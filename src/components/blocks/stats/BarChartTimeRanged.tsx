import {
  InfoIcon,
  Select,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React from 'react';
import useSWR from 'swr';

import {
  SIGNUP_FUNNEL_DELETED_SUMMARY,
  SIGNUP_FUNNEL_DROPOUTS,
  SIGNUP_FUNNEL_FILTERS,
  SIGNUP_FUNNEL_ID,
  SIGNUP_FUNNEL_MERGE_GROUPS,
  SIGNUP_FUNNEL_MODE,
  SIGNUP_FUNNEL_TITLE,
  USER_SIGNUP_FUNNEL_BUCKET_META,
} from '../../../constants/signupFunnel';
import {
  deletedSummaryText,
  FunnelMergeGroup,
  modifyData,
  type RawBucket,
} from '../../../helpers/stats';
import { cratePostFetcher } from '../../../store';
import { Card, CardContent, CardHeader } from '../../atoms/Card';
import { DatePicker } from '../../atoms/DatePicker';
import {
  DateRangePicker,
  formatLocalDateYmd,
  parseYmdToLocalDate,
} from '../../atoms/DateRangePicker';
import HorizontalBarChart from '../../atoms/stats/HorizontalBarChart';

const chartCategories: Array<{
  id: string;
  title: string;
  chartBackend?: string;
  filters: string[];
  funnelMergeGroups?: FunnelMergeGroup[];
  funnelMode?: 'stage' | 'dropout';
  /** Stage list id → its dropout list id, drawn as a part of that stage's bar. */
  funnelDropouts?: Record<string, string>;
  /** Cohort totals shown above the chart, never as bars. */
  deletedSummary?: { total: string; afterOnboarding: string };
}> = [
  {
    id: SIGNUP_FUNNEL_ID,
    title: SIGNUP_FUNNEL_TITLE,
    chartBackend: 'v2',
    filters: SIGNUP_FUNNEL_FILTERS,
    funnelMergeGroups: SIGNUP_FUNNEL_MERGE_GROUPS,
    funnelMode: SIGNUP_FUNNEL_MODE,
    funnelDropouts: SIGNUP_FUNNEL_DROPOUTS,
    deletedSummary: SIGNUP_FUNNEL_DELETED_SUMMARY,
  },
];

function getMonthDateRange(
  monthTag: string,
  monthToDatesMap: Record<string, string[]>,
) {
  return monthToDatesMap[monthTag];
}

export function ExactTimeSelector({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  mutate,
}) {
  return (
    <div className="flex flex-row items-center content-center justify-center">
      <div className="flex w-full items-start">Start Date:</div>
      <DatePicker
        date={startDate}
        setDate={date => {
          setStartDate(date);
          setTimeout(() => {
            mutate();
          }, 500);
        }}
      />
      <div className="flex w-full items-start">End Date</div>
      <DatePicker
        date={endDate}
        setDate={date => {
          setEndDate(date);
          setTimeout(() => {
            mutate();
          }, 500);
        }}
      />
    </div>
  );
}

export function MonthTimeSelector({
  startDate,
  endDate,
  setStartDate,
  setEndDate,
  mutate,
}) {
  const today = new Date();
  const thisYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-11
  const monthToDatesMap = {
    all: ['2021-01-01', today.toISOString().split('T')[0]],
    [`january (${currentMonth >= 0 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 0 ? thisYear : thisYear - 1}-01-01`,
      `${currentMonth >= 0 ? thisYear : thisYear - 1}-01-31`,
    ],
    [`february (${currentMonth >= 1 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 1 ? thisYear : thisYear - 1}-02-01`,
      `${currentMonth >= 1 ? thisYear : thisYear - 1}-02-28`,
    ],
    [`march (${currentMonth >= 2 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 2 ? thisYear : thisYear - 1}-03-01`,
      `${currentMonth >= 2 ? thisYear : thisYear - 1}-03-31`,
    ],
    [`april (${currentMonth >= 3 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 3 ? thisYear : thisYear - 1}-04-01`,
      `${currentMonth >= 3 ? thisYear : thisYear - 1}-04-30`,
    ],
    [`may (${currentMonth >= 4 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 4 ? thisYear : thisYear - 1}-05-01`,
      `${currentMonth >= 4 ? thisYear : thisYear - 1}-05-31`,
    ],
    [`june (${currentMonth >= 5 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 5 ? thisYear : thisYear - 1}-06-01`,
      `${currentMonth >= 5 ? thisYear : thisYear - 1}-06-30`,
    ],
    [`july (${currentMonth >= 6 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 6 ? thisYear : thisYear - 1}-07-01`,
      `${currentMonth >= 6 ? thisYear : thisYear - 1}-07-31`,
    ],
    [`august (${currentMonth >= 7 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 7 ? thisYear : thisYear - 1}-08-01`,
      `${currentMonth >= 7 ? thisYear : thisYear - 1}-08-31`,
    ],
    [`september (${currentMonth >= 8 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 8 ? thisYear : thisYear - 1}-09-01`,
      `${currentMonth >= 8 ? thisYear : thisYear - 1}-09-30`,
    ],
    [`october (${currentMonth >= 9 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 9 ? thisYear : thisYear - 1}-10-01`,
      `${currentMonth >= 9 ? thisYear : thisYear - 1}-10-31`,
    ],
    [`november (${currentMonth >= 10 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 10 ? thisYear : thisYear - 1}-11-01`,
      `${currentMonth >= 10 ? thisYear : thisYear - 1}-11-30`,
    ],
    [`december (${currentMonth >= 11 ? thisYear : thisYear - 1})`]: [
      `${currentMonth >= 11 ? thisYear : thisYear - 1}-12-01`,
      `${currentMonth >= 11 ? thisYear : thisYear - 1}-12-31`,
    ],
  };

  return (
    <div>
      <Select
        id="month-time-selector"
        value={startDate}
        options={Object.keys(monthToDatesMap).map(month => ({
          value: month,
          label: month,
        }))}
        onValueChange={val => {
          setStartDate(monthToDatesMap[val][0]);
          setEndDate(monthToDatesMap[val][1]);
          setTimeout(() => {
            mutate();
          }, 500);
        }}
      />
    </div>
  );
}

export function BarChartTimeRanged({
  initialCategory = SIGNUP_FUNNEL_ID,
  displayTimeSelection = true,
  displayVolunteersOnlyCheckbox = true,
  displayTooLowGermanLevelCheckbox = true,
  displayExactTimeSelection = false,
  bucketMetaMap = USER_SIGNUP_FUNNEL_BUCKET_META,
}) {
  const [category, setCategory] = React.useState(
    chartCategories.find(cat => cat.id === initialCategory),
  );
  const [volunteersOnly, setVolunteersOnly] = React.useState(false);
  const [includeTooLowGermanLevel, setIncludeTooLowGermanLevel] =
    React.useState(true);
  // German-level filtering is a cohort gate applied server-side via CohortSpec.
  // The frontend passes include_too_low_german_level; no filter step is removed here.
  const selectedFilters = [
    ...(category?.filters ?? []),
    ...Object.values(category?.funnelDropouts ?? {}),
    ...Object.values(category?.deletedSummary ?? {}),
  ];

  const today = new Date();
  const [startDate, setStartDate] = React.useState('2021-01-01');
  const [endDate, setEndDate] = React.useState(
    today.toISOString().split('T')[0],
  );

  // Array key: SWR uses the whole array for cache identity; cratePostFetcher
  // only receives the URL (first element) so params stay out of the path.
  const requestKey = [
    '/api/matching/users/statistics/user_journey_buckets/',
    startDate,
    endDate,
    volunteersOnly,
    includeTooLowGermanLevel,
    selectedFilters.join(','),
  ] as const;

  const { mutate, error, data, isLoading } = useSWR(
    requestKey,
    ([url]: readonly [string, ...unknown[]]) =>
      cratePostFetcher({
        selected_filters: selectedFilters,
        start_date: startDate,
        end_date: endDate,
        volunteers_only: volunteersOnly,
        include_too_low_german_level: includeTooLowGermanLevel,
      })(url, undefined),
    {},
  );

  if (isLoading) return <div>Loading...</div>;
  if (!data) {
    const errorMessage = error
      ? error instanceof Error
        ? error.message
        : String(error)
      : 'An error occurred';
    return <div>Error: {errorMessage}</div>;
  }

  const summaryIds = new Set<string>(
    Object.values(category?.deletedSummary ?? {}),
  );
  const buckets: RawBucket[] = data?.buckets ?? [];
  const summaryText = category?.deletedSummary
    ? deletedSummaryText(buckets, category.deletedSummary)
    : null;

  const modifiedData = modifyData(
    buckets.filter(bucket => !summaryIds.has(bucket.name)),
    {
      mergeGroups: category?.funnelMergeGroups ?? [],
      bucketMetaMap,
      mode: category?.funnelMode ?? 'dropout',
      dropouts: category?.funnelDropouts ?? {},
    },
  );

  // w-full: Card centres itself with mx-auto, which would otherwise shrink it
  // to its content inside the dashboard's flex column.
  return (
    <Card className="w-full">
      <CardHeader>
        <Text tag="h3" type={TextTypes.Body3}>
          {category?.title}
        </Text>
        <Text className="flex items-center gap-2">
          <InfoIcon width={12} height={12} />
          Includes all users that created an account from {startDate} to{' '}
          {endDate}. Guest accounts are not included.
        </Text>
        {summaryText ? <Text>{summaryText}</Text> : null}
        <div className="flex flex-row items-center gap-4 mt-3">
          {displayTimeSelection && (
            <div className="flex-1">
              <DateRangePicker
                range={{
                  from: parseYmdToLocalDate(startDate),
                  to: parseYmdToLocalDate(endDate),
                }}
                setRange={range => {
                  if (!range?.from) return;
                  setStartDate(formatLocalDateYmd(range.from));
                  setEndDate(formatLocalDateYmd(range.to ?? range.from));
                }}
              />
            </div>
          )}
          {displayExactTimeSelection && (
            <div className="flex-1">
              <ExactTimeSelector
                startDate={startDate}
                endDate={endDate}
                setStartDate={setStartDate}
                setEndDate={setEndDate}
                mutate={mutate}
              />
            </div>
          )}
          {displayVolunteersOnlyCheckbox && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="volunteers-only"
                checked={volunteersOnly}
                onChange={e => {
                  setVolunteersOnly(e.target.checked);
                  setTimeout(() => {
                    mutate();
                  }, 500);
                }}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label
                htmlFor="volunteers-only"
                className="text-sm font-medium text-gray-700"
              >
                Volunteers only
              </label>
            </div>
          )}
          {displayTooLowGermanLevelCheckbox && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="include-too-low-german-level"
                checked={includeTooLowGermanLevel}
                onChange={e => {
                  setIncludeTooLowGermanLevel(e.target.checked);
                  setTimeout(() => {
                    mutate();
                  }, 500);
                }}
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <label
                htmlFor="include-too-low-german-level"
                className="text-sm font-medium text-gray-700"
              >
                Include too low German level
              </label>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="min-w-[600px]">
        <HorizontalBarChart data={modifiedData} />
      </CardContent>
    </Card>
  );
}
