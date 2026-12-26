import { Select } from '@a-little-world/little-world-design-system';
import React from 'react';
import type { DateRange } from 'react-day-picker';
import styled from 'styled-components';

import type { SplitCount } from '../../../api/profileStatistics';
import {
  DateRangePicker,
  formatLocalDateYmd,
  parseYmdToLocalDate,
} from '../../atoms/DateRangePicker';

/** Shared by the profile tabs (General, Location): signup range and user type. */

const DEFAULT_START_DATE = '2024-01-01';

export type UserTypeFilter = keyof SplitCount;

const USER_TYPE_OPTIONS: { value: UserTypeFilter; label: string }[] = [
  { value: 'total', label: 'All users' },
  { value: 'volunteers', label: 'Volunteers' },
  { value: 'learners', label: 'Learners' },
];

export const percentage = (count: number, of: number) =>
  of ? Math.round((count / of) * 1000) / 10 : 0;

export const formatCount = (value: number) =>
  new Intl.NumberFormat('en-US').format(value);

const Controls = styled.div`
  align-items: flex-end;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.small};
`;

const UserTypeSelect = styled(Select)`
  min-width: 180px;
`;

/** Signup range (defaults to 2024-01-01 to today) and user type, plus the derived bounds. */
export function useProfileStatsFilters() {
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>(
    () => ({ from: parseYmdToLocalDate(DEFAULT_START_DATE), to: new Date() }),
  );
  const [userType, setUserType] = React.useState<UserTypeFilter>('total');

  const startDate = dateRange?.from ? formatLocalDateYmd(dateRange.from) : null;
  const endDate = dateRange?.to ? formatLocalDateYmd(dateRange.to) : null;
  const dateRangeIsValid =
    startDate !== null && endDate !== null && startDate <= endDate;

  return {
    dateRange,
    setDateRange,
    userType,
    setUserType,
    startDate,
    endDate,
    dateRangeIsValid,
  };
}

export function ProfileStatsControls({
  id,
  filters,
}: {
  /** Unique per tab: the Select needs a DOM id. */
  id: string;
  filters: ReturnType<typeof useProfileStatsFilters>;
}) {
  return (
    <Controls>
      <DateRangePicker
        label="Signed up between"
        range={filters.dateRange}
        setRange={filters.setDateRange}
      />
      <UserTypeSelect
        id={id}
        label="User type"
        placeholder="Select a user type"
        value={filters.userType}
        options={USER_TYPE_OPTIONS}
        onValueChange={value => filters.setUserType(value as UserTypeFilter)}
        cannotError
      />
    </Controls>
  );
}
