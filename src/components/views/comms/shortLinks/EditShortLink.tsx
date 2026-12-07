import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  ButtonVariations,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardSizes,
  InputWidth,
  PlusIcon,
  Select,
  Switch,
  Text,
  TextInput,
  TextTypes,
  TrashIcon,
} from '@a-little-world/little-world-design-system';
import React, { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import styled, { createGlobalStyle, useTheme } from 'styled-components';

import { AdminShortLink } from '../../../../api/shortLinks';

export const DeleteButton = styled(Button)`
  bottom: ${({ theme }) => theme.spacing.small};
`;

export const AddMoreButton = styled(Button)`
  color: ${({ theme }) => theme.color.text.highlight};
  flex-shrink: 0;

  &:disabled {
    color: ${({ theme }) => theme.color.text.disabled};
  }
`;

export const StyledForm = styled.form`
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

export const CookiesHeader = styled.div`
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.large};
  width: 100%;
`;

const CookieField = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  align-items: end;
  gap: ${({ theme }) => theme.spacing.small};
`;

const FieldBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
  width: 100%;
`;

const FieldHint = styled(Text).attrs({
  type: TextTypes.Body5,
  disableParser: true,
})`
  color: ${({ theme }) => theme.color.text.secondary};
  margin: 0;
`;

// Field help and the signup dropdown portal to the page, under the dialog
// (dialog is 1000, those layers are 100–200). Lift them while this form is open.
const AboveDialog = createGlobalStyle`
  [data-radix-popper-content-wrapper] {
    z-index: ${({ theme }) => theme.zIndex.toast} !important;
  }
`;

const CAMPAIGN_COOKIE = 'lw-signup-campaign';
const PARTNER_COOKIE = 'lw-company';

export type LinkFormValues = {
  tag: string;
  url: string;
  tracking_cookies_enabled: boolean;
  register_at_app_root: boolean;
  tracking_cookies: Array<{ name: string; value: string }>;
};

type Credit = 'none' | 'campaign' | 'partner' | 'custom';

type LinkFormProps = {
  editingLink: AdminShortLink | null;
  saving: boolean;
  initialValues: LinkFormValues;
  onCancel: () => void;
  onSubmit: (values: LinkFormValues) => void;
};

function filledCookies(rows: LinkFormValues['tracking_cookies']) {
  return rows.filter(row => row.name.trim() || row.value.trim());
}

function creditKind(values: LinkFormValues): Credit {
  if (!values.tracking_cookies_enabled) return 'none';
  const cookies = filledCookies(values.tracking_cookies);
  if (cookies.length === 1 && cookies[0].name === CAMPAIGN_COOKIE) {
    return 'campaign';
  }
  if (cookies.length === 1 && cookies[0].name === PARTNER_COOKIE) {
    return 'partner';
  }
  if (cookies.length === 0) return 'none';
  return 'custom';
}

function cookieValue(rows: LinkFormValues['tracking_cookies'], name: string) {
  return rows.find(row => row.name === name)?.value ?? '';
}

export function tiedToLabel(link: {
  tracking_cookies_enabled: boolean;
  tracking_cookies?: Array<{ name: string; value: string }> | null;
}): string {
  const values: LinkFormValues = {
    tag: '',
    url: '',
    tracking_cookies_enabled: link.tracking_cookies_enabled,
    register_at_app_root: false,
    tracking_cookies: link.tracking_cookies ?? [],
  };
  const kind = creditKind(values);
  if (kind === 'campaign') {
    return `Campaign · ${cookieValue(values.tracking_cookies, CAMPAIGN_COOKIE)}`;
  }
  if (kind === 'partner') {
    return `Partner · ${cookieValue(values.tracking_cookies, PARTNER_COOKIE)}`;
  }
  if (kind === 'custom') return 'Custom';
  return 'Nothing';
}

const CREDIT_HINT: Record<Credit, string> = {
  none: 'The link only opens the page.',
  campaign: 'Signups from this link are counted under the campaign name.',
  partner: 'People who sign up from this link are assigned to this partner.',
  custom:
    'This link already stores a source that is not one campaign or one partner. Edit the rows, or pick a campaign or partner above.',
};

function LinkForm({
  editingLink,
  saving,
  initialValues,
  onCancel,
  onSubmit,
}: LinkFormProps) {
  const theme = useTheme();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LinkFormValues>({
    mode: 'onSubmit',
    defaultValues: initialValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'tracking_cookies',
  });

  const [credit, setCredit] = useState<Credit>(() => creditKind(initialValues));
  const [campaignName, setCampaignName] = useState(() =>
    cookieValue(initialValues.tracking_cookies, CAMPAIGN_COOKIE),
  );
  const [partnerName, setPartnerName] = useState(() =>
    cookieValue(initialValues.tracking_cookies, PARTNER_COOKIE),
  );
  const [detailError, setDetailError] = useState('');
  const savedIsCustom = creditKind(initialValues) === 'custom';

  useEffect(() => {
    reset(initialValues);
    setCredit(creditKind(initialValues));
    setCampaignName(
      cookieValue(initialValues.tracking_cookies, CAMPAIGN_COOKIE),
    );
    setPartnerName(cookieValue(initialValues.tracking_cookies, PARTNER_COOKIE));
    setDetailError('');
  }, [initialValues, reset]);

  const creditOptions = [
    { label: 'Nothing', value: 'none' },
    { label: 'A campaign', value: 'campaign' },
    { label: 'A partner', value: 'partner' },
    ...(savedIsCustom
      ? [{ label: 'The source already saved', value: 'custom' }]
      : []),
  ];

  const applyCredit = (values: LinkFormValues): LinkFormValues => {
    if (credit === 'campaign') {
      return {
        ...values,
        tracking_cookies_enabled: true,
        tracking_cookies: [
          { name: CAMPAIGN_COOKIE, value: campaignName.trim() },
        ],
      };
    }
    if (credit === 'partner') {
      return {
        ...values,
        tracking_cookies_enabled: true,
        tracking_cookies: [{ name: PARTNER_COOKIE, value: partnerName.trim() }],
      };
    }
    if (credit === 'none') {
      return {
        ...values,
        tracking_cookies_enabled: false,
        tracking_cookies: [],
      };
    }
    return {
      ...values,
      tracking_cookies_enabled:
        filledCookies(values.tracking_cookies).length > 0,
    };
  };

  return (
    <Card width={CardSizes.Medium}>
      <AboveDialog />
      <StyledForm
        onSubmit={handleSubmit(values => {
          if (credit === 'campaign' && !campaignName.trim()) {
            setDetailError('Add the campaign name.');
            return;
          }
          if (credit === 'partner' && !partnerName.trim()) {
            setDetailError("Add the partner's short name.");
            return;
          }
          setDetailError('');
          onSubmit(applyCredit(values));
        })}
      >
        <CardHeader>
          {editingLink ? 'Edit short link' : 'Create short link'}
        </CardHeader>
        <CardContent
          align="flex-start"
          marginBottom={theme.spacing.large}
          scrollable
        >
          <TextInput
            readOnly={!!editingLink}
            label="Link name"
            labelTooltip="The name in the address you share. Use letters, numbers, and hyphens. It cannot be changed after the link is created."
            id="short-link-tag"
            placeholder="spring-campaign"
            {...register('tag', { required: 'Link name is required' })}
            error={errors.tag?.message}
          />

          <TextInput
            label="Sends people to"
            labelTooltip="The full page address people land on, including https://."
            id="short-link-url"
            placeholder="https://little-world.com/sign-up/"
            {...register('url', { required: 'A page address is required' })}
            error={errors.url?.message}
          />

          <Controller
            name="register_at_app_root"
            control={control}
            render={({ field: { value, onChange } }) => (
              <FieldBlock>
                <Switch
                  id="short-link-root"
                  label="Also offer a home-site address"
                  labelInline
                  checked={value}
                  onCheckedChange={onChange}
                />
                <FieldHint>
                  Leave this off to share little-world.com/links/name. Turn it
                  on when you also need home.little-world.com/name.
                </FieldHint>
              </FieldBlock>
            )}
          />

          <FieldBlock>
            <Select
              key={`${initialValues.tag}-${credit}`}
              id="short-link-credit"
              label="Tie this link to"
              placeholder="Choose one"
              value={credit}
              options={creditOptions}
              onValueChange={next => {
                setCredit(next as Credit);
                setDetailError('');
              }}
              cannotError
            />
            <FieldHint>{CREDIT_HINT[credit]}</FieldHint>
          </FieldBlock>

          {credit === 'campaign' && (
            <TextInput
              label="Campaign name"
              id="short-link-campaign"
              placeholder="spring-fair"
              value={campaignName}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                setCampaignName(event.target.value);
                setDetailError('');
              }}
              error={detailError}
            />
          )}

          {credit === 'partner' && (
            <FieldBlock>
              <TextInput
                label="Partner short name"
                id="short-link-partner"
                placeholder="generali"
                value={partnerName}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                  setPartnerName(event.target.value);
                  setDetailError('');
                }}
                error={detailError}
              />
              <FieldHint>
                The same short name as on the Companies page.
              </FieldHint>
            </FieldBlock>
          )}

          {credit === 'custom' && (
            <>
              <CookiesHeader>
                <FieldHint>
                  Name and value already saved on this link.
                </FieldHint>
                <AddMoreButton
                  variation={ButtonVariations.Circle}
                  appearance={ButtonAppearance.Secondary}
                  size={ButtonSizes.Medium}
                  onClick={() => append({ name: '', value: '' })}
                >
                  <PlusIcon label="Add another row" width={16} height={16} />
                </AddMoreButton>
              </CookiesHeader>
              {fields.map((field, index) => (
                <CookieField key={field.id}>
                  <TextInput
                    label="Name"
                    width={InputWidth.Small}
                    id={`cookie-name-${field.id}`}
                    {...register(`tracking_cookies.${index}.name` as const)}
                  />
                  <TextInput
                    label="Value"
                    width={InputWidth.Small}
                    id={`cookie-value-${field.id}`}
                    {...register(`tracking_cookies.${index}.value` as const)}
                  />
                  <DeleteButton
                    variation={ButtonVariations.Icon}
                    size={ButtonSizes.Medium}
                    onClick={() => remove(index)}
                  >
                    <TrashIcon
                      label="Remove row"
                      width={16}
                      height={16}
                      color="orange"
                    />
                  </DeleteButton>
                </CookieField>
              ))}
            </>
          )}
        </CardContent>

        <CardFooter align="space-between">
          <Button
            type="button"
            appearance={ButtonAppearance.Secondary}
            size={ButtonSizes.Medium}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            appearance={ButtonAppearance.Primary}
            size={ButtonSizes.Medium}
            disabled={saving}
            loading={saving}
          >
            {editingLink ? 'Save changes' : 'Create link'}
          </Button>
        </CardFooter>
      </StyledForm>
    </Card>
  );
}

export default LinkForm;
