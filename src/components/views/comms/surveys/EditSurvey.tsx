import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  InputWidth,
  Link,
  Loading,
  LoadingSizes,
  Select,
  StatusMessage,
  StatusTypes,
  Switch,
  Text,
  TextArea,
  TextTypes,
  TextInput,
  Toast,
} from '@a-little-world/little-world-design-system';
import { PlusIcon, TrashIcon } from '@heroicons/react/20/solid';
import React, { useEffect, useRef, useState } from 'react';
import {
  Control,
  Controller,
  FieldErrors,
  useFieldArray,
  useForm,
  UseFormRegister,
  UseFormSetValue,
  useWatch,
} from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import useSWR, { mutate } from 'swr';

import {
  ADMIN_SURVEY_CAMPAIGNS_ENDPOINT,
  createSurveyCampaign,
  fetchSurveyAudienceOptions,
  fetchSurveyCampaign,
  SurveyAudienceFilterOption,
  SurveyAudienceOptions,
  SurveyAudienceType,
  SurveyCampaign,
  SurveyCampaignPayload,
  SurveyTrigger,
  SurveyEligibleAfterEvent,
  SurveyQuestion,
  SurveyQuestionType,
  surveyPublicPath,
  surveyPublicUrl,
  updateSurveyCampaign,
} from '../../../../api/surveys';
import {
  parseIsoToDate,
  toEndOfDayIso,
  toStartOfDayIso,
} from '../../../../helpers/berlinDates';
import { SURVEYS_ROUTE } from '../../../../router/routes';
import { registerInput } from '../../../../store';
import { DatePicker } from '../../../atoms/DatePicker';
import StructureRail from '../../../atoms/StructureRail';
import { usePageHeader } from '../../../blocks/LayoutHeaderContext';
import {
  DeleteSectionBtn,
  Divider,
  EditorRoot,
  EmptyCallout,
  EmptyCalloutBody,
  EmptyCalloutText,
  EmptyCalloutTitle,
  FormStack,
  MainPane,
  PaneHeading,
  PaneHint,
  PaneRoot,
  SectionMeta,
  SectionMetaLabel,
  SectionNumGradient,
  SectionTitle,
  TopBarDivider,
  TwoCol,
  TwoPaneLayout,
} from '../../../atoms/EditorShell.styles';
import {
  CopyRow,
  InlineIcon,
  LinkPath,
  LinkPreview,
  LinkPreviewRow,
  LoadingWrap,
  LockedNotice,
  OptionCard,
  OptionHeader,
  OptionList,
  OptionTitle,
} from './EditSurvey.styles';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/**
 * The form mirrors the API shape rather than flattening it: `copy` and each question's label
 * are `{de, en}` blocks, so a field path is `copy.title.de` and nothing has to be reassembled
 * on save.
 */
type LocalizedValue = { de: string; en: string };

type QuestionOptionForm = {
  value: string;
  label: LocalizedValue;
};

type QuestionFormValues = {
  id: string;
  type: SurveyQuestionType;
  label: LocalizedValue;
  placeholder: LocalizedValue;
  required: boolean;
  scale: number;
  options: QuestionOptionForm[];
};

type SurveyFormValues = {
  slug: string;
  name: string;
  copy: {
    title: LocalizedValue;
    description: LocalizedValue;
    submit_button: LocalizedValue;
    after_submit_title: LocalizedValue;
    after_submit_text: LocalizedValue;
  };
  questions: QuestionFormValues[];
  audience_type: 'all' | 'company' | 'filter';
  audience_value: string;
  trigger: SurveyTrigger;
  eligible_after_event: SurveyEligibleAfterEvent;
  eligible_after_since: string | null;
  /** Preserved on edit so saving post-call cannot flatten it to once-per-user. */
  repeat_scope: 'user' | 'context';
  context_type: '' | 'live_session' | 'match';
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  max_shows: number;
  available_via_link: boolean;
  show_after_submit: boolean;
};

// ---------------------------------------------------------------------------
// Constants + helpers
// ---------------------------------------------------------------------------

/** Radix Select forbids an empty value, so the "Immediately" option carries this instead. */
const NO_ELIGIBILITY_EVENT = 'none';
const FIRST_QUALIFYING_CALL_PER_MATCH = 'first_qualifying_call_per_match';

/**
 * Dropdown contents come from `/api/admin/survey_campaigns/options/`, which serves the
 * backend enums directly. They were hardcoded here once and drifted — labels described a
 * rule that had changed, and one trigger was missing entirely, so a campaign type the
 * backend supported could not be created at all.
 *
 * `keepValue` guarantees the campaign's stored value is always present, so opening an older
 * campaign and saving it unchanged cannot silently snap it to a different trigger.
 */
function selectOptions(
  served: SurveyAudienceFilterOption[] | undefined,
  keepValue: string,
): { label: string; value: string }[] {
  const options = (served ?? []).map(option => ({
    label: option.label,
    value: option.value === '' ? NO_ELIGIBILITY_EVENT : option.value,
  }));
  const current = keepValue === '' ? NO_ELIGIBILITY_EVENT : keepValue;
  if (current && !options.some(option => option.value === current)) {
    options.push({ label: current, value: current });
  }
  return options;
}

const MIN_SCALE = 2;
const MAX_SCALE = 10;

/** An offer has to be shown at least once to be an offer at all. */
const MIN_MAX_SHOWS = 1;
const MAX_MAX_SHOWS = 10;
const DEFAULT_MAX_SHOWS = 3;

const QUESTION_TYPE_OPTIONS: { label: string; value: SurveyQuestionType }[] = [
  { value: 'rating', label: 'Rating' },
  { value: 'text', label: 'Text' },
  { value: 'choice', label: 'Choice' },
  { value: 'multiselect', label: 'Multi select' },
];

const OPTIONS_QUESTION_TYPES: SurveyQuestionType[] = ['choice', 'multiselect'];

const isOptionsType = (type: SurveyQuestionType) =>
  OPTIONS_QUESTION_TYPES.includes(type);

const AUDIENCE_PREFIX = {
  company: 'company:',
  filter: 'filter:',
} as const;

function encodeAudience(type: SurveyAudienceType, value: string) {
  if (type === 'company') return `${AUDIENCE_PREFIX.company}${value}`;
  if (type === 'filter') return `${AUDIENCE_PREFIX.filter}${value}`;
  return 'all';
}

function decodeAudience(encoded: string): {
  audience_type: SurveyAudienceType;
  audience_value: string;
} {
  if (encoded.startsWith(AUDIENCE_PREFIX.company)) {
    return {
      audience_type: 'company',
      audience_value: encoded.slice(AUDIENCE_PREFIX.company.length),
    };
  }
  if (encoded.startsWith(AUDIENCE_PREFIX.filter)) {
    return {
      audience_type: 'filter',
      audience_value: encoded.slice(AUDIENCE_PREFIX.filter.length),
    };
  }
  return { audience_type: 'all', audience_value: '' };
}

function audienceSelectOptions(
  options: SurveyAudienceOptions | undefined,
  currentType: SurveyAudienceType,
  currentValue: string,
) {
  const companies = new Set(options?.companies ?? []);
  if (currentType === 'company' && currentValue) companies.add(currentValue);

  const rows: { label: string; value: string }[] = [
    { label: 'Everyone', value: 'all' },
    // Values are `company` or `company/cohort` slugs; spacing the slash keeps cohorts legible.
    ...[...companies].sort().map(company => ({
      label: `Company · ${company.replace('/', ' / ')}`,
      value: encodeAudience('company', company),
    })),
    ...(options?.filters ?? []).map(filter => ({
      label: filter.label,
      value: encodeAudience('filter', filter.value),
    })),
  ];

  // A stored filter that is no longer offered still has to appear, or the select
  // would snap to Everyone on an unchanged save.
  const encoded = encodeAudience(currentType, currentValue);
  if (encoded !== 'all' && !rows.some(row => row.value === encoded)) {
    rows.push({ label: currentValue, value: encoded });
  }
  return rows;
}

const emptyLocalized = (): LocalizedValue => ({ de: '', en: '' });

/**
 * German letters the backend's ascii-only patterns would otherwise drop, so "Übung" becomes
 * "uebung" rather than "bung".
 */
const TRANSLITERATIONS: [RegExp, string][] = [
  [/ä/g, 'ae'],
  [/ö/g, 'oe'],
  [/ü/g, 'ue'],
  [/ß/g, 'ss'],
];

const asciify = (value: string) =>
  TRANSLITERATIONS.reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement),
    value.toLowerCase(),
  ).replace(/[^a-z0-9\s_-]/g, '');

/**
 * Campaign slug: kebab-case. `SurveyCampaign._validate_slug` rejects underscores because the
 * slug is reused in URL path segments.
 */
function slugify(value: string) {
  return asciify(value)
    .trim()
    .replace(/[\s-]+/g, '-');
}

/**
 * Option *values* can still be slugged from labels — they are the stored answer, not a
 * JSON key with a 40-character pattern. Deliberately not `slugify`: hyphens vs underscores.
 * Question ids are minted on the campaign, not here.
 */
function questionIdFrom(label: string, index: number) {
  const candidate = asciify(label)
    .trim()
    .replace(/[\s-]+/g, '_')
    .replace(/^_+/, '')
    .slice(0, 40);
  return /^[a-z]/.test(candidate) ? candidate : `question_${index + 1}`;
}

function uniqueAmong(candidate: string, used: Set<string>): string {
  if (!used.has(candidate)) return candidate;
  let suffix = 2;
  while (used.has(`${candidate}_${suffix}`)) suffix += 1;
  return `${candidate}_${suffix}`;
}

function clampScale(value: unknown): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < MIN_SCALE) return MIN_SCALE;
  if (parsed > MAX_SCALE) return MAX_SCALE;
  return Math.round(parsed);
}

const localizedFrom = (value?: {
  de?: string;
  en?: string;
}): LocalizedValue => ({
  de: value?.de ?? '',
  en: value?.en ?? '',
});

const defaultOption = (): QuestionOptionForm => ({
  value: '',
  label: emptyLocalized(),
});

const defaultQuestion = (
  type: SurveyQuestionType = 'text',
): QuestionFormValues => ({
  id: '',
  type,
  label: emptyLocalized(),
  placeholder: emptyLocalized(),
  required: type === 'rating',
  scale: 5,
  options:
    type === 'choice' || type === 'multiselect'
      ? [defaultOption(), defaultOption()]
      : [],
});

const defaultFormValues: SurveyFormValues = {
  slug: '',
  name: '',
  copy: {
    title: emptyLocalized(),
    description: emptyLocalized(),
    submit_button: emptyLocalized(),
    after_submit_title: emptyLocalized(),
    after_submit_text: emptyLocalized(),
  },
  questions: [defaultQuestion('rating')],
  audience_type: 'all',
  audience_value: '',
  trigger: 'on_session',
  eligible_after_event: '',
  eligible_after_since: null,
  repeat_scope: 'user',
  context_type: '',
  active: false,
  starts_at: null,
  ends_at: null,
  max_shows: DEFAULT_MAX_SHOWS,
  available_via_link: false,
  show_after_submit: false,
};

function campaignToFormValues(campaign: SurveyCampaign): SurveyFormValues {
  return {
    slug: campaign.slug,
    name: campaign.name,
    copy: {
      title: localizedFrom(campaign.copy?.title),
      description: localizedFrom(campaign.copy?.description),
      submit_button: localizedFrom(campaign.copy?.submit_button),
      after_submit_title: localizedFrom(campaign.copy?.after_submit_title),
      after_submit_text: localizedFrom(campaign.copy?.after_submit_text),
    },
    questions: campaign.questions.map(question => ({
      id: question.id ?? '',
      type: question.type,
      label: localizedFrom(question.label),
      placeholder: localizedFrom(question.placeholder),
      required: Boolean(question.required),
      scale: question.scale ?? campaign.scale ?? 5,
      options: isOptionsType(question.type)
        ? (question.options ?? []).length
          ? (question.options ?? []).map(option => ({
              value: option.value,
              label: localizedFrom(option.label),
            }))
          : [defaultOption(), defaultOption()]
        : [],
    })),
    audience_type: campaign.audience_type,
    audience_value: campaign.audience_value,
    trigger: campaign.trigger,
    eligible_after_event: campaign.eligible_after_event,
    eligible_after_since: campaign.eligible_after_since,
    repeat_scope: campaign.repeat_scope,
    context_type: campaign.context_type,
    active: campaign.active,
    starts_at: campaign.starts_at,
    ends_at: campaign.ends_at,
    max_shows: campaign.max_shows,
    available_via_link: campaign.available_via_link,
    show_after_submit: campaign.show_after_submit,
  };
}

/** Drop a language that was left entirely blank so the backend sees "no English" cleanly. */
function pruneLocalized(value?: LocalizedValue) {
  const de = value?.de?.trim() ?? '';
  const en = value?.en?.trim() ?? '';
  const pruned: { de?: string; en?: string } = { de };
  if (en) pruned.en = en;
  return pruned;
}

function formValuesToPayload(values: SurveyFormValues): SurveyCampaignPayload {
  const questions: SurveyQuestion[] = values.questions.map(question => {
    const payload: SurveyQuestion = {
      type: question.type,
      required: question.required,
      label: pruneLocalized(question.label),
    };
    // Echo a stored id so answered questions stay addressable. New rows omit it;
    // SurveyCampaign.clean mints one. Copy is not a source of ids.
    const id = question.id?.trim();
    if (id) payload.id = id;

    if (question.type === 'rating') {
      payload.scale = clampScale(question.scale);
      return payload;
    }
    if (question.type === 'text') {
      const placeholder = pruneLocalized(question.placeholder);
      if (placeholder.de) payload.placeholder = placeholder;
      return payload;
    }

    const usedOptionValues = new Set<string>();
    payload.options = (question.options ?? []).map((option, optionIndex) => {
      const generatedValue =
        option.value.trim() || questionIdFrom(option.label.de, optionIndex);
      const value = uniqueAmong(generatedValue, usedOptionValues);
      usedOptionValues.add(value);
      return {
        value,
        label: pruneLocalized(option.label),
      };
    });
    return payload;
  });

  return {
    slug: values.slug.trim(),
    name: values.name.trim(),
    copy: {
      title: pruneLocalized(values.copy.title),
      description: pruneLocalized(values.copy.description),
      submit_button: pruneLocalized(values.copy.submit_button),
      after_submit_title: pruneLocalized(values.copy.after_submit_title),
      after_submit_text: pruneLocalized(values.copy.after_submit_text),
    },
    questions,
    audience_type: values.audience_type,
    audience_value:
      values.audience_type === 'all' ? '' : values.audience_value.trim(),
    trigger: values.trigger,
    eligible_after_event: values.eligible_after_event,
    eligible_after_since: values.eligible_after_event
      ? values.eligible_after_since
      : null,
    // New campaigns are once-per-user. Existing ones (post-call) keep the scope they arrived with.
    repeat_scope: values.repeat_scope,
    context_type: values.context_type,
    active: values.active,
    starts_at: values.starts_at,
    ends_at: values.ends_at,
    // Clamped into range. A blank field falls back to the default; a typed 0 becomes the
    // minimum rather than silently becoming 3, which is what `Number(x) || 3` used to do.
    max_shows: Math.min(
      MAX_MAX_SHOWS,
      Math.max(MIN_MAX_SHOWS, Number(values.max_shows) || DEFAULT_MAX_SHOWS),
    ),
    available_via_link: values.available_via_link,
    show_after_submit: values.show_after_submit,
  };
}

// ---------------------------------------------------------------------------
// LocalizedField — the same string in both languages, side by side
// ---------------------------------------------------------------------------

function LocalizedField({
  register,
  name,
  label,
  placeholderDe,
  placeholderEn,
  required,
  multiline,
  disabled,
}: {
  register: UseFormRegister<SurveyFormValues>;
  /** Path of the `{de, en}` block; the two inputs register `<name>.de` and `<name>.en`. */
  name: string;
  label: string;
  placeholderDe?: string;
  placeholderEn?: string;
  required?: boolean;
  multiline?: boolean;
  disabled?: boolean;
}) {
  const Field = multiline ? TextArea : TextInput;
  return (
    <CopyRow>
      <Field
        label={`${label} (German)`}
        required={required}
        disabled={disabled}
        placeholder={placeholderDe}
        rows={multiline ? 3 : undefined}
        width={InputWidth.Large}
        {...registerInput({ register, name: `${name}.de` })}
      />
      <Field
        label={`${label} (English)`}
        disabled={disabled}
        placeholder={placeholderEn}
        rows={multiline ? 3 : undefined}
        width={InputWidth.Large}
        {...registerInput({ register, name: `${name}.en` })}
      />
    </CopyRow>
  );
}

// ---------------------------------------------------------------------------
// DetailsPane — everything that is not a question
// ---------------------------------------------------------------------------

function DetailsPane({
  register,
  control,
  errors,
  setValue,
  values,
  isNew,
  questionCount,
  onAddQuestion,
  saving,
  audienceOptions,
  eligibleAfterLocked,
}: {
  register: UseFormRegister<SurveyFormValues>;
  control: Control<SurveyFormValues>;
  errors: FieldErrors<SurveyFormValues>;
  setValue: UseFormSetValue<SurveyFormValues>;
  values: SurveyFormValues;
  isNew: boolean;
  questionCount: number;
  onAddQuestion: () => void;
  saving: boolean;
  audienceOptions?: SurveyAudienceOptions;
  /** The campaign has offers; `SurveyCampaign.clean` refuses a new condition. */
  eligibleAfterLocked: boolean;
}) {
  return (
    <PaneRoot>
      <div>
        <PaneHeading>Survey details</PaneHeading>
        <PaneHint>
          Who sees this survey, when, and what the card says. German is
          required; leave English blank and German is shown to everyone.
        </PaneHint>
      </div>

      <FormStack>
        <TwoCol>
          <TextInput
            label="Internal name"
            required
            placeholder="e.g. Acme service check-in"
            width={InputWidth.Large}
            error={errors.name?.message}
            {...registerInput({
              register,
              name: 'name',
              options: { required: 'Required' },
            })}
          />
          <TextInput
            label="Slug"
            required
            placeholder="auto-from-name"
            labelTooltip="Stable identifier used by analytics. Cannot be changed once responses exist."
            width={InputWidth.Large}
            disabled={!isNew}
            error={errors.slug?.message}
            {...registerInput({
              register,
              name: 'slug',
              options: { required: 'Required' },
            })}
          />
        </TwoCol>
        <TwoCol>
          <Controller
            name="starts_at"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DatePicker
                date={parseIsoToDate(value)}
                setDate={d => onChange(toStartOfDayIso(d))}
                disabled={saving}
                label="Campaign start"
                tooltipText="Start of the selected day, Europe/Berlin. Leave empty to start as soon as the survey is active."
              />
            )}
          />
          <Controller
            name="ends_at"
            control={control}
            render={({ field: { value, onChange } }) => (
              <DatePicker
                date={parseIsoToDate(value)}
                setDate={d => onChange(toEndOfDayIso(d))}
                disabled={saving}
                label="Campaign end"
                tooltipText="End of the selected day, Europe/Berlin. After this, nobody is offered the survey — including people who would otherwise become eligible later. Leave empty to run until the survey is deactivated."
              />
            )}
          />
        </TwoCol>

        <Divider />
        <SectionTitle>Audience and timing</SectionTitle>

        <TwoCol>
          <Controller
            name="audience_type"
            control={control}
            render={() => (
              <Select
                key={`audience_${encodeAudience(values.audience_type, values.audience_value)}`}
                id="survey_audience"
                label="Audience"
                labelTooltip="Everyone, a company already on the platform, or one of the filters used for banners and events."
                placeholder="Select an audience"
                value={encodeAudience(
                  values.audience_type,
                  values.audience_value,
                )}
                options={audienceSelectOptions(
                  audienceOptions,
                  values.audience_type,
                  values.audience_value,
                )}
                onValueChange={next => {
                  const decoded = decodeAudience(next);
                  setValue('audience_type', decoded.audience_type, {
                    shouldDirty: true,
                  });
                  setValue('audience_value', decoded.audience_value, {
                    shouldDirty: true,
                  });
                }}
                cannotError
              />
            )}
          />
        </TwoCol>

        <TwoCol>
          <Controller
            name="trigger"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Select
                key={`trigger_${String(value)}`}
                id="survey_trigger"
                label="When to offer it"
                labelTooltip="When the card is presented in the app. Choose No in-app trigger for a survey that is only available at its link. Eligibility is separate: a user who does not yet match Eligible after is skipped until they do."
                placeholder="Select a trigger"
                value={value ?? 'on_session'}
                options={selectOptions(
                  audienceOptions?.triggers,
                  values.trigger,
                )}
                onValueChange={next => {
                  onChange(next);
                  if (next === 'none') {
                    setValue('available_via_link', true, {
                      shouldDirty: true,
                    });
                  }
                }}
                cannotError
              />
            )}
          />
          <Controller
            name="eligible_after_event"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Select
                key={`eligible_after_${String(value || NO_ELIGIBILITY_EVENT)}`}
                id="survey_eligible_after"
                label="Eligible after"
                labelTooltip="As soon as they match this condition they can be offered the survey. Match created, halfway to match success, and match success count if any tandem match qualifies, and the survey is still offered once. Halfway uses half of the live match-success token threshold. First qualifying call with a new match is offered again for each tandem match, after that pair's first call of 10 minutes or longer. Support chats do not count. Use Only since to ignore matches that reached this earlier."
                placeholder="Select a condition"
                disabled={saving || eligibleAfterLocked}
                value={value || NO_ELIGIBILITY_EVENT}
                options={selectOptions(
                  audienceOptions?.eligible_after_events,
                  values.eligible_after_event,
                )}
                onValueChange={next => {
                  const event = next === NO_ELIGIBILITY_EVENT ? '' : next;
                  onChange(event);
                  if (!event) {
                    setValue('eligible_after_since', null, {
                      shouldDirty: true,
                    });
                  }
                  if (event === FIRST_QUALIFYING_CALL_PER_MATCH) {
                    setValue('repeat_scope', 'context', { shouldDirty: true });
                    setValue('context_type', 'match', { shouldDirty: true });
                    setValue('available_via_link', false, {
                      shouldDirty: true,
                    });
                    if (values.trigger === 'none') {
                      setValue('trigger', 'on_session', { shouldDirty: true });
                    }
                  } else if (
                    values.eligible_after_event ===
                      FIRST_QUALIFYING_CALL_PER_MATCH &&
                    values.context_type === 'match'
                  ) {
                    setValue('repeat_scope', 'user', { shouldDirty: true });
                    setValue('context_type', '', { shouldDirty: true });
                  }
                }}
                cannotError
              />
            )}
          />
        </TwoCol>

        {!!values.eligible_after_event && (
          <TwoCol>
            <Controller
              name="eligible_after_since"
              control={control}
              render={({ field: { value, onChange } }) => (
                <DatePicker
                  date={parseIsoToDate(value)}
                  setDate={d => onChange(toStartOfDayIso(d))}
                  disabled={saving}
                  label="Only since (required to go live)"
                  tooltipText="Start of the selected day, Europe/Berlin. Only people who reached Eligible after on or after this date are included. Required before the survey can be activated, so going live never asks everyone who reached the condition years ago. To include them on purpose, pick an early date."
                />
              )}
            />
          </TwoCol>
        )}
        {eligibleAfterLocked && (
          <LockedNotice>
            Eligible after is locked because this survey has already been
            offered. Changing it would ask people who already answered again.
            Create a new survey instead.
          </LockedNotice>
        )}

        <TwoCol>
          <Controller
            name="available_via_link"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Switch
                label={
                  value
                    ? 'Available at a public link'
                    : 'Not available at a link'
                }
                labelTooltip={
                  values.context_type === 'match'
                    ? 'Link delivery is not supported yet for once-per-match surveys.'
                    : values.trigger === 'none'
                      ? 'This survey has no in-app trigger, so the public link is its only delivery path. Turning this off also sets When to offer it back to an in-app trigger.'
                      : 'Anyone signed in who matches the audience can open the survey at this URL. Independent of When to offer it.'
                }
                labelInline
                cannotError
                checked={!!value}
                onCheckedChange={next => {
                  onChange(next);
                  if (!next && values.trigger === 'none') {
                    setValue('trigger', 'on_session', { shouldDirty: true });
                  }
                }}
                disabled={saving || values.context_type === 'match'}
              />
            )}
          />
        </TwoCol>
        {values.context_type === 'match' && (
          <LockedNotice>
            {values.eligible_after_event === FIRST_QUALIFYING_CALL_PER_MATCH
              ? "Offered once per tandem match, after that pair's first qualifying call. A link is not available for this."
              : 'Link delivery is not supported yet for once-per-match surveys.'}
          </LockedNotice>
        )}
        {values.available_via_link && !!values.slug.trim() && (
          <LinkPreview>
            <Text type={TextTypes.Body7} tag="div">
              {values.context_type === 'live_session'
                ? 'Shareable URL — add ?live_session=<uuid> for a specific call.'
                : 'Shareable URL. Anyone signed in who matches the audience can open it.'}
            </Text>
            <LinkPreviewRow>
              <LinkPath>{surveyPublicPath(values.slug.trim())}</LinkPath>
              <Link
                href={surveyPublicUrl(values.slug.trim())}
                target="_blank"
                rel="noreferrer"
              >
                Open
              </Link>
            </LinkPreviewRow>
          </LinkPreview>
        )}

        <TwoCol>
          <TextInput
            label="Times to re-ask"
            type="number"
            min={MIN_MAX_SHOWS}
            max={MAX_MAX_SHOWS}
            step={1}
            labelTooltip={
              values.trigger === 'none'
                ? 'Only applies to in-app popup delivery. Link visits ignore this cap.'
                : 'How often an unanswered survey is shown again as a popup before it gives up. Link visits ignore this cap.'
            }
            width={InputWidth.Large}
            error={errors.max_shows?.message}
            {...registerInput({
              register,
              name: 'max_shows',
              options: {
                valueAsNumber: true,
                min: {
                  value: MIN_MAX_SHOWS,
                  message: `At least ${MIN_MAX_SHOWS}`,
                },
                max: {
                  value: MAX_MAX_SHOWS,
                  message: `At most ${MAX_MAX_SHOWS}`,
                },
              },
            })}
          />
        </TwoCol>
      </FormStack>
      <Divider />
      <SectionTitle>Card copy</SectionTitle>

      <LocalizedField
        register={register}
        name="copy.title"
        label="Title"
        required
        placeholderDe="Wie gefällt dir unser Angebot?"
        placeholderEn="How are you finding the service?"
        disabled={saving}
      />
      <LocalizedField
        register={register}
        name="copy.description"
        label="Description"
        multiline
        disabled={saving}
      />
      <LocalizedField
        register={register}
        name="copy.submit_button"
        label="Submit button"
        required
        placeholderDe="Feedback abgeben"
        placeholderEn="Submit feedback"
        disabled={saving}
      />

      <Divider />
      <SectionTitle>After submit</SectionTitle>
      <Controller
        name="show_after_submit"
        control={control}
        render={({ field: { value, onChange } }) => (
          <Switch
            label={
              value
                ? 'Shows a screen after submit'
                : 'No screen after submit'
            }
            labelTooltip="After a successful answer, the app shows this title and text in a window the person can close. The copy stays saved when the switch is off."
            labelInline
            cannotError
            checked={!!value}
            onCheckedChange={onChange}
            disabled={saving}
          />
        )}
      />
      {values.show_after_submit && (
        <>
          <LocalizedField
            register={register}
            name="copy.after_submit_title"
            label="Title"
            required
            placeholderDe="Danke für deine Antwort"
            placeholderEn="Thanks for your answer"
            disabled={saving}
          />
          <LocalizedField
            register={register}
            name="copy.after_submit_text"
            label="Text"
            required
            multiline
            placeholderDe="Wir haben dein Feedback erhalten."
            placeholderEn="We've received your feedback."
            disabled={saving}
          />
        </>
      )}

      {questionCount === 0 && (
        <EmptyCallout>
          <EmptyCalloutText>
            <EmptyCalloutTitle>No questions yet</EmptyCalloutTitle>
            <EmptyCalloutBody>
              A survey needs at least one question. Add a rating, a written
              question, a choice, or a multi-select.
            </EmptyCalloutBody>
          </EmptyCalloutText>
          <Button
            appearance={ButtonAppearance.Primary}
            size={ButtonSizes.Small}
            onClick={onAddQuestion}
          >
            <InlineIcon>
              <PlusIcon />
            </InlineIcon>
            Add question
          </Button>
        </EmptyCallout>
      )}
    </PaneRoot>
  );
}

// ---------------------------------------------------------------------------
// QuestionPane — one question of any type
// ---------------------------------------------------------------------------

function OptionsEditor({
  questionIndex,
  register,
  control,
  locked,
  saving,
}: {
  questionIndex: number;
  register: UseFormRegister<SurveyFormValues>;
  control: Control<SurveyFormValues>;
  locked: boolean;
  saving: boolean;
}) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: `questions.${questionIndex}.options`,
  });

  return (
    <FormStack>
      <SectionTitle>Options</SectionTitle>
      <PaneHint>
        The value is what gets stored in answers. Labels are copy and can still
        be edited after people have answered. Multi-select answers are saved in
        this order, not the order they were clicked.
      </PaneHint>
      <OptionList>
        {fields.map((field, optionIndex) => (
          <OptionCard key={field.id}>
            <OptionHeader>
              <OptionTitle>Option {optionIndex + 1}</OptionTitle>
              <DeleteSectionBtn
                type="button"
                onClick={() => remove(optionIndex)}
                disabled={locked || fields.length <= 1 || saving}
              >
                <InlineIcon>
                  <TrashIcon />
                </InlineIcon>
                Remove
              </DeleteSectionBtn>
            </OptionHeader>
            <TextInput
              label="Value"
              required
              placeholder="e.g. too_short"
              labelTooltip={
                locked
                  ? 'Option values are frozen once someone has answered this question.'
                  : 'Stored in answers. Frozen once someone has picked this option.'
              }
              width={InputWidth.Large}
              disabled={locked || saving}
              {...registerInput({
                register,
                name: `questions.${questionIndex}.options.${optionIndex}.value`,
              })}
            />
            <LocalizedField
              register={register}
              name={`questions.${questionIndex}.options.${optionIndex}.label`}
              label="Label"
              required
              placeholderDe="Zu kurz"
              placeholderEn="Too short"
              disabled={saving}
            />
          </OptionCard>
        ))}
      </OptionList>
      <Button
        appearance={ButtonAppearance.Secondary}
        size={ButtonSizes.Small}
        type="button"
        onClick={() => append(defaultOption())}
        disabled={saving}
      >
        <InlineIcon>
          <PlusIcon />
        </InlineIcon>
        Add option
      </Button>
    </FormStack>
  );
}

function QuestionPane({
  index,
  total,
  register,
  control,
  setValue,
  locked,
  onRemove,
  saving,
}: {
  index: number;
  total: number;
  register: UseFormRegister<SurveyFormValues>;
  control: Control<SurveyFormValues>;
  setValue: UseFormSetValue<SurveyFormValues>;
  locked: boolean;
  onRemove: () => void;
  saving: boolean;
}) {
  const type = useWatch({
    control,
    name: `questions.${index}.type`,
  }) as SurveyQuestionType;
  const options = useWatch({
    control,
    name: `questions.${index}.options`,
  });

  return (
    <PaneRoot>
      <SectionMeta>
        <SectionMetaLabel>Question</SectionMetaLabel>
        <SectionNumGradient>
          {String(index + 1).padStart(2, '0')}
        </SectionNumGradient>
        <SectionMetaLabel>
          · {index + 1} of {total}
        </SectionMetaLabel>
        <DeleteSectionBtn type="button" onClick={onRemove} disabled={locked}>
          <InlineIcon>
            <TrashIcon />
          </InlineIcon>
          {locked ? 'Answered — cannot delete' : 'Delete question'}
        </DeleteSectionBtn>
      </SectionMeta>

      {locked && (
        <LockedNotice>
          People have already answered this question, so it cannot be removed or
          have its type changed — their answers would stop meaning anything. The
          wording is still editable. Rating scale and option values stay frozen.
        </LockedNotice>
      )}

      <FormStack>
        <TwoCol>
          <Controller
            name={`questions.${index}.type`}
            control={control}
            render={({ field: { value, onChange } }) => (
              <Select
                key={`question_type_${index}_${value}`}
                id={`survey_question_type_${index}`}
                label="Type"
                labelTooltip="Rating is stars, choice is one option, multi select is several. The stored name for a single-option question is still Choice."
                placeholder="Select a type"
                value={value}
                options={QUESTION_TYPE_OPTIONS}
                onValueChange={next => {
                  const questionType = next as SurveyQuestionType;
                  onChange(questionType);
                  if (isOptionsType(questionType)) {
                    if (!options?.length) {
                      setValue(`questions.${index}.options`, [
                        defaultOption(),
                        defaultOption(),
                      ]);
                    }
                  } else {
                    setValue(`questions.${index}.options`, []);
                  }
                }}
                disabled={locked || saving}
                cannotError
              />
            )}
          />
          {type === 'rating' && (
            <Controller
              name={`questions.${index}.scale`}
              control={control}
              rules={{ required: 'Required' }}
              render={({ field: { value, onChange, onBlur, name, ref } }) => (
                <TextInput
                  label="Scale"
                  type="number"
                  required
                  min={MIN_SCALE}
                  max={MAX_SCALE}
                  step={1}
                  disabled={locked || saving}
                  labelTooltip={
                    locked
                      ? 'Scale is frozen because someone has already submitted this rating. Changing it would make existing scores mean something else.'
                      : 'Highest score a user can give.'
                  }
                  width={InputWidth.Large}
                  id={`survey_question_scale_${index}`}
                  name={name}
                  value={value ?? ''}
                  inputRef={ref as unknown as React.RefObject<HTMLInputElement>}
                  onBlur={() => {
                    const parsed = Number(value);
                    if (!Number.isFinite(parsed) || parsed < MIN_SCALE) {
                      onChange(MIN_SCALE);
                    } else if (parsed > MAX_SCALE) {
                      onChange(MAX_SCALE);
                    }
                    onBlur();
                  }}
                  onChange={event => {
                    const raw = event.target.value;
                    if (raw === '') {
                      onChange(raw);
                      return;
                    }
                    const next = Number(raw);
                    if (Number.isNaN(next)) return;
                    onChange(Math.min(MAX_SCALE, next));
                  }}
                />
              )}
            />
          )}
        </TwoCol>

        <LocalizedField
          register={register}
          name={`questions.${index}.label`}
          label="Question"
          required
          placeholderDe={
            type === 'rating'
              ? 'Wie zufrieden bist du?'
              : 'Was können wir besser machen?'
          }
          placeholderEn={
            type === 'rating'
              ? 'How satisfied are you?'
              : 'What could we do better?'
          }
          disabled={saving}
        />
        {type === 'text' && (
          <LocalizedField
            register={register}
            name={`questions.${index}.placeholder`}
            label="Placeholder"
            placeholderDe="Schreib dein Feedback hier"
            placeholderEn="Leave your feedback here"
            disabled={saving}
          />
        )}
        {isOptionsType(type) && (
          <OptionsEditor
            questionIndex={index}
            register={register}
            control={control}
            locked={locked}
            saving={saving}
          />
        )}

        <Controller
          name={`questions.${index}.required`}
          control={control}
          render={({ field: { value, onChange } }) => (
            <Switch
              label={value ? 'Answer required' : 'Answer optional'}
              labelInline
              cannotError
              checked={!!value}
              onCheckedChange={onChange}
              disabled={saving}
            />
          )}
        />
      </FormStack>
    </PaneRoot>
  );
}

// ---------------------------------------------------------------------------
// EditSurvey — main page
// ---------------------------------------------------------------------------

function EditSurvey() {
  const { campaignId } = useParams<{ campaignId: string }>();
  const navigate = useNavigate();
  const isNew = campaignId === 'new';

  const [selectedSection, setSelectedSection] = useState<'details' | number>(
    'details',
  );
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    id: number;
    headline: string;
    title: string;
  } | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const detailUrl = `${ADMIN_SURVEY_CAMPAIGNS_ENDPOINT}${campaignId}/`;
  const { data, isLoading, error } = useSWR<SurveyCampaign>(
    !isNew ? detailUrl : null,
    () => fetchSurveyCampaign(Number(campaignId)),
  );
  const { data: audienceOptions } = useSWR(
    `${ADMIN_SURVEY_CAMPAIGNS_ENDPOINT}options/`,
    fetchSurveyAudienceOptions,
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SurveyFormValues>({ defaultValues: defaultFormValues });

  const {
    fields: questionFields,
    append,
    remove,
    move,
  } = useFieldArray({ control, name: 'questions', keyName: 'fieldId' });

  const hydratedIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (isNew || !data) return;
    // Hydrate once per campaign so SWR revalidation cannot wipe in-progress edits.
    if (hydratedIdRef.current === campaignId) return;
    hydratedIdRef.current = campaignId ?? null;
    reset(campaignToFormValues(data));
  }, [isNew, data, reset, campaignId]);

  const values = watch();
  const watchedName = values.name;
  const prevNameRef = useRef('');

  useEffect(() => {
    if (!isNew) return;
    const autoSlug = slugify(watchedName ?? '');
    const slugStillAuto =
      !values.slug?.trim() || values.slug === slugify(prevNameRef.current);
    if (slugStillAuto) setValue('slug', autoSlug);
    prevNameRef.current = watchedName ?? '';
  }, [isNew, watchedName, values.slug, setValue]);

  const lockedQuestions = data?.locked_questions ?? [];
  const questionTitles = (values.questions ?? []).map(
    question => question.label?.de || question.label?.en || '',
  );

  const addQuestion = () => {
    append(defaultQuestion());
    setSelectedSection(questionFields.length);
  };

  const onSave = async (formValues: SurveyFormValues) => {
    setSaving(true);
    setSaveError(null);
    try {
      const payload = formValuesToPayload(formValues);
      if (!payload.questions.length) {
        setSaveError('Add at least one question.');
        setToast({
          id: Date.now(),
          headline: 'Error',
          title: 'Survey not saved.',
        });
        return;
      }
      // Mirrors `SurveyCampaign.clean`: going live without a lower bound would offer the
      // survey to everyone who ever reached the condition, however long ago.
      if (
        payload.active &&
        payload.eligible_after_event &&
        !payload.eligible_after_since
      ) {
        setSaveError(
          "Choose 'Only since' before activating a survey with an 'Eligible after' condition.",
        );
        setToast({
          id: Date.now(),
          headline: 'Error',
          title: 'Survey not saved.',
        });
        return;
      }
      if (isNew) {
        const created = await createSurveyCampaign(payload);
        await mutate(ADMIN_SURVEY_CAMPAIGNS_ENDPOINT);
        setToast({
          id: Date.now(),
          headline: 'Success',
          title: 'Survey created.',
        });
        navigate(`${SURVEYS_ROUTE}${created.id}/`);
        return;
      }
      const updated = await updateSurveyCampaign(Number(campaignId), payload);
      await mutate(ADMIN_SURVEY_CAMPAIGNS_ENDPOINT);
      await mutate(detailUrl);
      reset(campaignToFormValues(updated));
      setToast({
        id: Date.now(),
        headline: 'Success',
        title: 'Survey saved.',
      });
    } catch (e: any) {
      // The model refuses to activate a campaign with missing copy, among other rules; its
      // message is more useful than anything this form could guess.
      setSaveError(e?.message || 'Failed to save survey.');
      setToast({
        id: Date.now(),
        headline: 'Error',
        title: 'Survey not saved.',
      });
    } finally {
      setSaving(false);
    }
  };

  const pageTitle = isNew ? 'New survey' : values.name || data?.name || '…';

  usePageHeader({
    breadcrumbs: {
      items: [{ label: 'Surveys', to: SURVEYS_ROUTE }],
      current: pageTitle,
    },
    actions: (
      <>
        <Controller
          name="active"
          control={control}
          render={({ field: { value, onChange } }) => (
            <Switch
              label={value ? 'Active' : 'Draft'}
              labelInline
              cannotError
              checked={!!value}
              onCheckedChange={onChange}
              disabled={saving}
            />
          )}
        />
        <TopBarDivider />
        <Button
          appearance={ButtonAppearance.Primary}
          size={ButtonSizes.Small}
          onClick={handleSubmit(onSave)}
          disabled={saving}
          loading={saving}
        >
          Save changes
        </Button>
      </>
    ),
  });

  return (
    <EditorRoot>
      {error && (
        <StatusMessage type={StatusTypes.Error} visible>
          Failed to load survey.
        </StatusMessage>
      )}
      {saveError && (
        <StatusMessage type={StatusTypes.Error} visible withBorder>
          {saveError}
        </StatusMessage>
      )}
      {!isNew && !!data?.missing_copy?.length && (
        <StatusMessage type={StatusTypes.Warning} visible withBorder>
          {`Cannot be activated yet — missing: ${data.missing_copy.join(', ')}.`}
        </StatusMessage>
      )}

      {isLoading && !isNew ? (
        <LoadingWrap>
          <Loading size={LoadingSizes.Medium} />
        </LoadingWrap>
      ) : (
        <TwoPaneLayout>
          <StructureRail
            sectionTitles={questionTitles}
            selectedSection={selectedSection}
            onSelectDetails={() => setSelectedSection('details')}
            onSelectSection={setSelectedSection}
            onAddSection={addQuestion}
            onMoveUp={idx => move(idx, idx - 1)}
            onMoveDown={idx => move(idx, idx + 1)}
            saving={saving}
            detailsLabel="Survey details"
            sectionsLabel="Questions"
            addLabel="Add question"
            untitledLabel="Untitled question"
            emptyLabel="No questions yet. Add one to save."
          />

          <MainPane>
            {selectedSection === 'details' ? (
              <DetailsPane
                register={register}
                control={control}
                errors={errors}
                setValue={setValue}
                values={values}
                isNew={isNew}
                questionCount={questionFields.length}
                onAddQuestion={addQuestion}
                saving={saving}
                audienceOptions={audienceOptions}
                eligibleAfterLocked={!isNew && (data?.offered ?? 0) > 0}
              />
            ) : (
              <QuestionPane
                key={selectedSection}
                index={selectedSection as number}
                total={questionFields.length}
                register={register}
                control={control}
                setValue={setValue}
                locked={lockedQuestions.includes(
                  values.questions?.[selectedSection as number]?.id ?? '',
                )}
                onRemove={() => {
                  remove(selectedSection as number);
                  setSelectedSection('details');
                }}
                saving={saving}
              />
            )}
          </MainPane>
        </TwoPaneLayout>
      )}

      {toast && (
        <Toast
          key={toast.id}
          headline={toast.headline}
          title={toast.title}
          onClose={() => setToast(null)}
        />
      )}
    </EditorRoot>
  );
}

export default EditSurvey;
