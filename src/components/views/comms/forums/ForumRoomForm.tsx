import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardSizes,
  Select,
  StatusMessage,
  StatusTypes,
  Switch,
  Text,
  TextArea,
  TextInput,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import styled, { useTheme } from 'styled-components';

import {
  ForumAccessMode,
  ForumAllowedUser,
  ForumRoom,
  searchForumUsers,
} from '../../../../api/forumRooms';
import { registerInput } from '../../../../store';
import { FormField, FormLabel } from '../../../atoms/FormLayout';

export type ForumRoomFormValues = {
  title: string;
  description: string;
  event_group_id: string;
  key: string;
  access_mode: ForumAccessMode;
  audience_filter: string;
  is_active: boolean;
  allowed_users: ForumAllowedUser[];
};

type ForumRoomFormProps = {
  editingRoom: ForumRoom | null;
  saving: boolean;
  modalError: string | null;
  initialValues: ForumRoomFormValues;
  onCancel: () => void;
  onSubmit: (values: ForumRoomFormValues) => void;
};

const FormBody = styled(CardContent)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.small};
`;

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.small};

  @media (max-width: ${({ theme }) => theme.breakpoints.medium}) {
    grid-template-columns: 1fr;
  }
`;

const UserPicker = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
`;

const SearchResults = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
  max-height: 12rem;
  overflow-y: auto;
  border: 1px solid ${({ theme }) => theme.color.border.subtle};
  border-radius: ${({ theme }) => theme.radius.xxsmall};
  padding: ${({ theme }) => theme.spacing.xxsmall};
  background: ${({ theme }) => theme.color.surface.secondary};
`;

const UserRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.small};
  padding: ${({ theme }) => theme.spacing.xxsmall};
  border-radius: ${({ theme }) => theme.radius.xxxsmall};
  background: ${({ theme }) => theme.color.surface.primary};
`;

const UserDetails = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const UserMeta = styled(Text).attrs({
  type: TextTypes.Body7,
  tag: 'span' as const,
})`
  color: ${({ theme }) => theme.color.text.tertiary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const EmptyText = styled(Text).attrs({
  type: TextTypes.Body7,
  tag: 'p' as const,
})`
  margin: 0;
  color: ${({ theme }) => theme.color.text.tertiary};
`;

const ACCESS_MODE_OPTIONS: Array<{
  label: string;
  value: ForumAccessMode;
}> = [
  { label: 'Open to all users', value: 'open' },
  { label: 'Audience filter', value: 'audience' },
  { label: 'Restricted to allowed users', value: 'restricted' },
];

const AUDIENCE_FILTER_OPTIONS = [
  { label: 'None', value: 'none' },
  { label: 'Learners with A1/A2 German', value: 'learners_with_a1a2' },
  { label: 'Learners above A1/A2', value: 'learners_above_a1a2' },
  { label: 'All registered volunteers', value: 'volunteers' },
  { label: 'All registered learners', value: 'learners' },
  { label: 'Onboarded volunteers', value: 'onboarded_volunteers' },
  { label: 'Onboarded learners', value: 'onboarded_learners' },
  { label: 'Learners outside Germany', value: 'learners_outside_germany' },
  { label: 'Random-call users', value: 'random_call_users' },
  { label: 'Match-eligible users', value: 'match_eligible_users' },
  { label: 'NRW residents', value: 'nrw_residents' },
];

function ForumRoomForm({
  editingRoom,
  saving,
  modalError,
  initialValues,
  onCancel,
  onSubmit,
}: ForumRoomFormProps) {
  const theme = useTheme();
  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ForumRoomFormValues>({
    defaultValues: initialValues,
  });
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ForumAllowedUser[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const accessMode = watch('access_mode');
  const allowedUsers = watch('allowed_users');

  useEffect(() => {
    reset(initialValues);
  }, [initialValues, reset]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearchError(null);
      return;
    }

    let active = true;
    const timeout = window.setTimeout(() => {
      setSearching(true);
      setSearchError(null);
      searchForumUsers(trimmed)
        .then(users => {
          if (active) setResults(users);
        })
        .catch(() => {
          if (active) {
            setResults([]);
            setSearchError('Could not search users.');
          }
        })
        .finally(() => {
          if (active) setSearching(false);
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [query]);

  const addUser = (user: ForumAllowedUser) => {
    if (allowedUsers.some(existing => existing.uuid === user.uuid)) return;
    setValue('allowed_users', [...allowedUsers, user], { shouldDirty: true });
  };

  const removeUser = (uuid: string) => {
    setValue(
      'allowed_users',
      allowedUsers.filter(user => user.uuid !== uuid),
      { shouldDirty: true },
    );
  };

  return (
    <Card width={CardSizes.Large}>
      <CardHeader
        asContainer
        center={false}
        align="stretch"
        marginBottom={theme.spacing.xsmall}
      >
        <Text type={TextTypes.Heading4} center={false}>
          {editingRoom ? 'Edit forum' : 'Create forum'}
        </Text>
      </CardHeader>
      <FormBody
        scrollable
        align="stretch"
        textAlign="left"
        gap={theme.spacing.xsmall}
        marginBottom={theme.spacing.xsmall}
      >
        {modalError && (
          <StatusMessage type={StatusTypes.Error} visible>
            {modalError}
          </StatusMessage>
        )}

        <TextInput
          id="title"
          label="Title"
          placeholder="Enter forum title"
          required
          error={errors?.title?.message}
          {...registerInput({
            register,
            name: 'title',
            options: { required: 'Required' },
          })}
        />

        <TextArea
          id="description"
          label="Description"
          placeholder="Enter forum description"
          rows={3}
          error={errors?.description?.message}
          {...registerInput({ register, name: 'description' })}
        />

        <TwoCol>
          <TextInput
            id="event_group_id"
            label="Event group ID (optional)"
            placeholder="e.g. sprachnerds"
            {...registerInput({
              register,
              name: 'event_group_id',
              options: {
                setValueAs: (value: string) => value.trim(),
              },
            })}
          />
          <TextInput
            id="key"
            label="Forum key (optional)"
            placeholder="Derived automatically when blank"
            disabled={!!editingRoom}
            {...registerInput({
              register,
              name: 'key',
              options: {
                setValueAs: (value: string) => value.trim(),
              },
            })}
          />
        </TwoCol>

        <TwoCol>
          <Controller
            name="access_mode"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Select
                id="access_mode"
                label="Access"
                placeholder="Select access"
                value={value}
                options={ACCESS_MODE_OPTIONS}
                onValueChange={nextValue =>
                  onChange(nextValue as ForumAccessMode)
                }
                cannotError
                inModal
              />
            )}
          />
          {accessMode === 'audience' && (
            <Controller
              name="audience_filter"
              control={control}
              render={({ field: { value, onChange } }) => (
                <Select
                  id="audience_filter"
                  label="Audience filter"
                  placeholder="Select audience filter"
                  value={value}
                  options={AUDIENCE_FILTER_OPTIONS}
                  onValueChange={onChange}
                  cannotError
                  inModal
                />
              )}
            />
          )}
          {accessMode !== 'audience' && (
            <Controller
              name="is_active"
              control={control}
              render={({ field: { value, onChange } }) => (
                <FormField>
                  <FormLabel>Status</FormLabel>
                  <Switch
                    label={value ? 'Active' : 'Inactive'}
                    labelInline
                    checked={value}
                    onCheckedChange={onChange}
                    cannotError
                  />
                </FormField>
              )}
            />
          )}
        </TwoCol>

        {accessMode === 'audience' && (
          <Controller
            name="is_active"
            control={control}
            render={({ field: { value, onChange } }) => (
              <Switch
                label={value ? 'Active' : 'Inactive'}
                labelInline
                checked={value}
                onCheckedChange={onChange}
                cannotError
              />
            )}
          />
        )}

        {accessMode === 'restricted' && (
          <UserPicker>
            <FormLabel>Allowed users</FormLabel>
            {allowedUsers.length === 0 ? (
              <EmptyText>No users allowed yet.</EmptyText>
            ) : (
              <SearchResults>
                {allowedUsers.map(user => (
                  <UserRow key={user.uuid}>
                    <UserDetails>
                      <Text type={TextTypes.Body5}>
                        {user.first_name} {user.second_name}
                      </Text>
                      <UserMeta>{user.email}</UserMeta>
                    </UserDetails>
                    <Button
                      appearance={ButtonAppearance.Secondary}
                      size={ButtonSizes.Small}
                      onClick={() => removeUser(user.uuid)}
                    >
                      Remove
                    </Button>
                  </UserRow>
                ))}
              </SearchResults>
            )}

            <TextInput
              id="allowed-user-search"
              label="Search users to allow"
              placeholder="Search by name or email"
              value={query}
              onChange={event => setQuery(event.target.value)}
              disabled={saving}
            />
            {searching && <EmptyText>Searching…</EmptyText>}
            {searchError && (
              <StatusMessage type={StatusTypes.Error} visible>
                {searchError}
              </StatusMessage>
            )}
            {!searching && query.trim() && results.length === 0 && (
              <EmptyText>No matching users.</EmptyText>
            )}
            {results.length > 0 && (
              <SearchResults>
                {results.map(user => {
                  const selected = allowedUsers.some(
                    allowed => allowed.uuid === user.uuid,
                  );
                  return (
                    <UserRow key={user.uuid}>
                      <UserDetails>
                        <Text type={TextTypes.Body5}>
                          {user.first_name} {user.second_name}
                        </Text>
                        <UserMeta>{user.email}</UserMeta>
                      </UserDetails>
                      <Button
                        appearance={ButtonAppearance.Secondary}
                        size={ButtonSizes.Small}
                        onClick={() => addUser(user)}
                        disabled={selected}
                      >
                        {selected ? 'Added' : 'Add'}
                      </Button>
                    </UserRow>
                  );
                })}
              </SearchResults>
            )}
          </UserPicker>
        )}
      </FormBody>
      <CardFooter align="space-between">
        <Button
          appearance={ButtonAppearance.Secondary}
          size={ButtonSizes.Small}
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          appearance={ButtonAppearance.Primary}
          size={ButtonSizes.Small}
          onClick={handleSubmit(onSubmit)}
          disabled={saving}
        >
          {saving ? 'Saving…' : 'Save'}
        </Button>
      </CardFooter>
    </Card>
  );
}

export default ForumRoomForm;
