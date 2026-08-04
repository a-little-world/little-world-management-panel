import React, { useCallback, useMemo, useState } from 'react';
import styled from 'styled-components';
import useSWR from 'swr';

import {
  dateToString,
  getTodayDateString,
  stringToDate,
} from '../../../helpers/date';
import { dataFetcher } from '../../../store';
import { DatePicker } from '../../atoms/DatePicker';
import Stat, { StatCards } from '../../atoms/stats/Stat';

const DEFAULT_START_DATE = '2024-01-01';

type PhoneNumberData = {
  phone_mobile_provided_count: number;
  user_form_filled_count: number;
  phone_mobile_provided_percentage: number;
};

const Wrapper = styled.div`
  padding: ${({ theme }) => theme.spacing.medium};
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.medium};
`;

const DateRangeSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

const DateRangeLabel = styled.label`
  font-size: 1rem;
  font-weight: bold;
`;

const DatePickerContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.small};
  flex-wrap: wrap;
`;

const PhoneNumberOverview = () => {
  const [startDateString, setStartDateString] = useState(DEFAULT_START_DATE);
  const [endDateString, setEndDateString] = useState(getTodayDateString());

  const startDate = useMemo(
    () => stringToDate(startDateString),
    [startDateString],
  );
  const endDate = useMemo(() => stringToDate(endDateString), [endDateString]);

  const apiUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set('start_date', startDateString);
    params.set('end_date', endDateString);
    return `/api/matching/users/statistics/user_preferences/?${params.toString()}`;
  }, [startDateString, endDateString]);

  const { data, isLoading } = useSWR<PhoneNumberData>(apiUrl, dataFetcher);

  const handleStartDateChange = useCallback((date: Date | string | null) => {
    if (date == null) return;
    setStartDateString(typeof date === 'string' ? date : dateToString(date));
  }, []);
  const handleEndDateChange = useCallback((date: Date | string | null) => {
    if (date == null) return;
    setEndDateString(typeof date === 'string' ? date : dateToString(date));
  }, []);

  return (
    <Wrapper>
      <DateRangeSection>
        <DateRangeLabel>Select a date range</DateRangeLabel>
        <DatePickerContainer>
          <DatePicker date={startDate} setDate={handleStartDateChange} />
          <DatePicker date={endDate} setDate={handleEndDateChange} />
        </DatePickerContainer>
      </DateRangeSection>
      <StatCards>
        <Stat
          stat={
            isLoading
              ? undefined
              : `${data?.phone_mobile_provided_percentage ?? 0}%`
          }
          label="Phone number provided (user form filled)"
          breakdown={
            !isLoading && data
              ? [
                  {
                    label: 'Users',
                    value: `${data.phone_mobile_provided_count} of ${data.user_form_filled_count}`,
                  },
                ]
              : undefined
          }
        />
      </StatCards>
    </Wrapper>
  );
};

export default PhoneNumberOverview;
