import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  ButtonVariations,
  Label,
  StatusMessage,
  StatusTypes,
  Text,
  TextTypes,
  TrashIcon,
} from '@a-little-world/little-world-design-system';
import React from 'react';
import styled, { useTheme } from 'styled-components';

import {
  parseIsoToDate,
  toEndOfDayIso,
  toStartOfDayIso,
} from '../../helpers/berlinDates';
import { DatePicker } from '../atoms/DatePicker';

/** A whole-day period stored as instants: start of the first day to end of the last, in Berlin. */
export interface DateRange {
  starts_at: string | null;
  ends_at: string | null;
}

/**
 * Client-side checks that need no server round trip. Overlaps between ranges are left to the
 * server, which returns which ranges clash.
 */
export function validateDateRanges(ranges: DateRange[]): true | string {
  for (const [index, range] of ranges.entries()) {
    if (!range.starts_at) return `Dates ${index + 1}: pick a start day.`;
    if (range.ends_at && range.ends_at <= range.starts_at) {
      return `Dates ${index + 1}: the end day can't be before the start day.`;
    }
  }
  return true;
}

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xsmall};
  width: 100%;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: ${({ theme }) => theme.spacing.xsmall};
  align-items: end;
`;

const RemoveButton = styled(Button)`
  margin-bottom: ${({ theme }) => theme.spacing.xxxsmall};
`;

type DateRangesFieldProps = {
  label: string;
  tooltipText?: string;
  value: DateRange[];
  onChange: (ranges: DateRange[]) => void;
  disabled?: boolean;
  error?: string;
  emptyText?: string;
  addLabel?: string;
};

export function DateRangesField({
  label,
  tooltipText,
  value,
  onChange,
  disabled,
  error,
  emptyText = 'No dates.',
  addLabel = 'Add dates',
}: DateRangesFieldProps) {
  const theme = useTheme();
  const now = new Date().toISOString();

  const update = (index: number, patch: Partial<DateRange>) =>
    onChange(
      value.map((range, i) => (i === index ? { ...range, ...patch } : range)),
    );

  return (
    <List>
      <Label bold tooltipText={tooltipText}>
        {label}
      </Label>
      {value.length === 0 && <Text type={TextTypes.Body6}>{emptyText}</Text>}
      {value.map((range, index) => {
        const ended = Boolean(range.ends_at && range.ends_at <= now);
        return (
          // Ranges have no id until saved; the list is short and only edited in place.
          <Row key={index}>
            <DatePicker
              label={`Start ${index + 1}`}
              date={parseIsoToDate(range.starts_at)}
              setDate={d => update(index, { starts_at: toStartOfDayIso(d) })}
              disabled={disabled}
            />
            <DatePicker
              label={ended ? `End ${index + 1} (ended)` : `End ${index + 1}`}
              date={parseIsoToDate(range.ends_at)}
              setDate={d => update(index, { ends_at: toEndOfDayIso(d) })}
              disabled={disabled}
            />
            <RemoveButton
              type="button"
              variation={ButtonVariations.Icon}
              size={ButtonSizes.Small}
              disabled={disabled}
              title={`Remove dates ${index + 1}`}
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              <TrashIcon
                label={`Remove dates ${index + 1}`}
                width={16}
                height={16}
                color={theme.color.status.error}
              />
            </RemoveButton>
          </Row>
        );
      })}
      {error && (
        <StatusMessage type={StatusTypes.Error} visible>
          {error}
        </StatusMessage>
      )}
      <div>
        <Button
          type="button"
          appearance={ButtonAppearance.Secondary}
          size={ButtonSizes.Small}
          disabled={disabled}
          onClick={() =>
            onChange([...value, { starts_at: null, ends_at: null }])
          }
        >
          {addLabel}
        </Button>
      </div>
    </List>
  );
}

export default DateRangesField;
