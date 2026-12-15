import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  Card,
  CardHeader,
  StatusMessage,
  StatusTypes,
  Tag,
  TagAppearance,
  TagSizes,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React, { useState } from 'react';
import styled from 'styled-components';
import useSWR from 'swr';

import {
  createScoringSettings,
  createScoringTag,
  deleteScoringSettings,
  deleteScoringTag,
  makeDefaultScoringSettings,
  ScoringSettingsRow,
  ScoringTagRow,
  updateScoringSettings,
  updateScoringTag,
} from '../../api/index';
import { dataFetcher } from '../../store';
import Modal from '../atoms/Modal';

const Grid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.medium};
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
`;

const Panel = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.small};
  padding: ${({ theme }) => theme.spacing.medium};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.small};
  flex-wrap: wrap;
`;

const Item = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
  padding: ${({ theme }) => theme.spacing.small} 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.border.subtle};
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
  width: 100%;
`;

const Input = styled.input`
  width: 100%;
  padding: ${({ theme }) => theme.spacing.xxsmall};
  border: 1px solid ${({ theme }) => theme.color.border.subtle};
  border-radius: ${({ theme }) => theme.radius.small};
  font: inherit;
`;

const CheckboxRow = styled.label`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

const numberValue = (value: string) => Number(value);

const emptySettings = {
  name: '',
  version: '',
  time_slot_min_slots: 3,
  waiting_points_per_day: 2,
  waiting_max_days: 21,
  first_search_bonus: 10,
  active_match_penalty_enabled: false,
  active_match_penalty: -10,
};

const emptyTag = { name: '', slug: '', description: '' };

function SettingsForm({
  initial,
  onCancel,
  onSubmit,
  submitting,
}: {
  initial?: ScoringSettingsRow;
  onCancel: () => void;
  onSubmit: (values: Partial<ScoringSettingsRow>) => void;
  submitting: boolean;
}) {
  const [values, setValues] = useState<any>(initial ?? emptySettings);
  const set = (key: string, value: any) =>
    setValues((current: any) => ({ ...current, [key]: value }));

  return (
    <Panel>
      <Field>
        <Text type={TextTypes.Body6}>Name</Text>
        <Input
          value={values.name}
          onChange={event => set('name', event.target.value)}
        />
      </Field>
      <Field>
        <Text type={TextTypes.Body6}>Version</Text>
        <Input
          value={values.version}
          onChange={event => set('version', event.target.value)}
        />
      </Field>
      <Grid>
        <Field>
          <Text type={TextTypes.Body6}>Min overlapping slots</Text>
          <Input
            type="number"
            value={values.time_slot_min_slots}
            onChange={event =>
              set('time_slot_min_slots', numberValue(event.target.value))
            }
          />
        </Field>
        <Field>
          <Text type={TextTypes.Body6}>Waiting points / day</Text>
          <Input
            type="number"
            step="0.1"
            value={values.waiting_points_per_day}
            onChange={event =>
              set('waiting_points_per_day', numberValue(event.target.value))
            }
          />
        </Field>
        <Field>
          <Text type={TextTypes.Body6}>Waiting max days</Text>
          <Input
            type="number"
            value={values.waiting_max_days}
            onChange={event =>
              set('waiting_max_days', numberValue(event.target.value))
            }
          />
        </Field>
        <Field>
          <Text type={TextTypes.Body6}>First-search bonus</Text>
          <Input
            type="number"
            step="0.1"
            value={values.first_search_bonus}
            onChange={event =>
              set('first_search_bonus', numberValue(event.target.value))
            }
          />
        </Field>
      </Grid>
      <CheckboxRow>
        <input
          type="checkbox"
          checked={values.active_match_penalty_enabled}
          onChange={event =>
            set('active_match_penalty_enabled', event.target.checked)
          }
        />
        <Text type={TextTypes.Body6}>Penalise healthy active matches</Text>
      </CheckboxRow>
      <Field>
        <Text type={TextTypes.Body6}>Active-match penalty</Text>
        <Input
          type="number"
          step="0.1"
          value={values.active_match_penalty}
          onChange={event =>
            set('active_match_penalty', numberValue(event.target.value))
          }
        />
      </Field>
      <Row>
        <Button
          appearance={ButtonAppearance.Primary}
          disabled={submitting}
          onClick={() => onSubmit(values)}
        >
          Save
        </Button>
        <Button appearance={ButtonAppearance.Secondary} onClick={onCancel}>
          Cancel
        </Button>
      </Row>
    </Panel>
  );
}

function TagForm({
  initial,
  onCancel,
  onSubmit,
  submitting,
}: {
  initial?: ScoringTagRow;
  onCancel: () => void;
  onSubmit: (values: Partial<ScoringTagRow>) => void;
  submitting: boolean;
}) {
  const [values, setValues] = useState<any>(initial ?? emptyTag);
  const set = (key: string, value: any) =>
    setValues((current: any) => ({ ...current, [key]: value }));

  return (
    <Panel>
      <Field>
        <Text type={TextTypes.Body6}>Name</Text>
        <Input
          value={values.name}
          onChange={event => set('name', event.target.value)}
        />
      </Field>
      <Field>
        <Text type={TextTypes.Body6}>Slug (immutable after creation)</Text>
        <Input
          value={values.slug}
          disabled={Boolean(initial)}
          onChange={event => set('slug', event.target.value)}
        />
      </Field>
      <Field>
        <Text type={TextTypes.Body6}>Description</Text>
        <Input
          value={values.description}
          onChange={event => set('description', event.target.value)}
        />
      </Field>
      <Row>
        <Button
          appearance={ButtonAppearance.Primary}
          disabled={submitting}
          onClick={() => onSubmit(values)}
        >
          Save
        </Button>
        <Button appearance={ButtonAppearance.Secondary} onClick={onCancel}>
          Cancel
        </Button>
      </Row>
    </Panel>
  );
}

export function ScoringSettings() {
  const { data: settings, mutate: mutateSettings } = useSWR<
    ScoringSettingsRow[]
  >('/api/matching/scoring_settings/', dataFetcher);
  const { data: tags, mutate: mutateTags } = useSWR<ScoringTagRow[]>(
    '/api/matching/scoring_tags/',
    dataFetcher,
  );

  const [settingsDialog, setSettingsDialog] = useState<
    ScoringSettingsRow | 'new' | null
  >(null);
  const [tagDialog, setTagDialog] = useState<ScoringTagRow | 'new' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    setSettingsDialog(null);
    setTagDialog(null);
    setSubmitting(false);
  };

  const failed = (err: any) =>
    setError(err?.message ?? 'The request failed. Please try again.');

  const saveSettings = (values: Partial<ScoringSettingsRow>) => {
    setSubmitting(true);
    setError(null);
    const done = () => {
      close();
      mutateSettings();
    };
    if (settingsDialog === 'new') {
      createScoringSettings({ values, onSuccess: done, onError: failed });
    } else if (settingsDialog) {
      updateScoringSettings({
        id: settingsDialog.id,
        values,
        onSuccess: done,
        onError: failed,
      });
    }
  };

  const saveTag = (values: Partial<ScoringTagRow>) => {
    setSubmitting(true);
    setError(null);
    const done = () => {
      close();
      mutateTags();
    };
    if (tagDialog === 'new') {
      createScoringTag({ values, onSuccess: done, onError: failed });
    } else if (tagDialog) {
      updateScoringTag({
        slug: tagDialog.slug,
        values,
        onSuccess: done,
        onError: failed,
      });
    }
  };

  return (
    <>
      <Modal
        label="Scoring settings"
        open={settingsDialog !== null}
        onClose={close}
      >
        {settingsDialog !== null ? (
          <SettingsForm
            initial={settingsDialog === 'new' ? undefined : settingsDialog}
            onCancel={close}
            onSubmit={saveSettings}
            submitting={submitting}
          />
        ) : null}
      </Modal>
      <Modal label="Matching pool tag" open={tagDialog !== null} onClose={close}>
        {tagDialog !== null ? (
          <TagForm
            initial={tagDialog === 'new' ? undefined : tagDialog}
            onCancel={close}
            onSubmit={saveTag}
            submitting={submitting}
          />
        ) : null}
      </Modal>

      <Grid>
        <Panel>
          <CardHeader>Scoring settings</CardHeader>
          <Text type={TextTypes.Body5}>
            Every scoring run uses one of these policies. The default is used
            when no setting is chosen.
          </Text>
          {error ? (
            <StatusMessage type={StatusTypes.Error} visible>
              {error}
            </StatusMessage>
          ) : null}
          <Row>
            <Button
              size={ButtonSizes.Small}
              appearance={ButtonAppearance.Primary}
              onClick={() => setSettingsDialog('new')}
            >
              New scoring settings
            </Button>
          </Row>
          {(settings ?? []).map(row => (
            <Item key={row.id}>
              <Row>
                <Text type={TextTypes.Body5} bold>
                  {row.name}
                </Text>
                <Tag appearance={TagAppearance.outline} size={TagSizes.small}>
                  {row.version}
                </Tag>
                {row.is_default ? (
                  <Tag appearance={TagAppearance.success} size={TagSizes.small}>
                    default
                  </Tag>
                ) : null}
              </Row>
              <Text type={TextTypes.Body6}>
                {row.time_slot_min_slots} slots ·{' '}
                {row.waiting_points_per_day} pts/day · max{' '}
                {row.waiting_max_days} days · first search{' '}
                {row.first_search_bonus} · active-match penalty{' '}
                {row.active_match_penalty_enabled
                  ? row.active_match_penalty
                  : 'off'}
              </Text>
              <Row>
                <Button
                  size={ButtonSizes.Small}
                  appearance={ButtonAppearance.Secondary}
                  onClick={() => setSettingsDialog(row)}
                >
                  Edit
                </Button>
                {!row.is_default ? (
                  <>
                    <Button
                      size={ButtonSizes.Small}
                      appearance={ButtonAppearance.Secondary}
                      onClick={() =>
                        makeDefaultScoringSettings({
                          id: row.id,
                          onSuccess: () => mutateSettings(),
                          onError: failed,
                        })
                      }
                    >
                      Make default
                    </Button>
                    <Button
                      size={ButtonSizes.Small}
                      appearance={ButtonAppearance.Secondary}
                      onClick={() =>
                        deleteScoringSettings({
                          id: row.id,
                          onSuccess: () => mutateSettings(),
                          onError: failed,
                        })
                      }
                    >
                      Delete
                    </Button>
                  </>
                ) : null}
              </Row>
            </Item>
          ))}
        </Panel>

        <Panel>
          <CardHeader>Matching pool tags</CardHeader>
          <Text type={TextTypes.Body5}>
            Tags label score pools. A scoring run can add its scores to one pool,
            and the Scores page can filter or optimise only that pool.
          </Text>
          <Row>
            <Button
              size={ButtonSizes.Small}
              appearance={ButtonAppearance.Primary}
              onClick={() => setTagDialog('new')}
            >
              New tag
            </Button>
          </Row>
          {(tags ?? []).map(row => (
            <Item key={row.slug}>
              <Row>
                <Text type={TextTypes.Body5} bold>
                  {row.name}
                </Text>
                <Tag appearance={TagAppearance.outline} size={TagSizes.small}>
                  {row.slug}
                </Tag>
              </Row>
              {row.description ? (
                <Text type={TextTypes.Body6}>{row.description}</Text>
              ) : null}
              <Row>
                <Button
                  size={ButtonSizes.Small}
                  appearance={ButtonAppearance.Secondary}
                  onClick={() => setTagDialog(row)}
                >
                  Edit
                </Button>
                <Button
                  size={ButtonSizes.Small}
                  appearance={ButtonAppearance.Secondary}
                  onClick={() =>
                    deleteScoringTag({
                      slug: row.slug,
                      onSuccess: () => mutateTags(),
                      onError: failed,
                    })
                  }
                >
                  Delete
                </Button>
              </Row>
            </Item>
          ))}
        </Panel>
      </Grid>
    </>
  );
}

export default ScoringSettings;
