import {
  Select,
  Tag,
  TagAppearance,
  TagSizes,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import React, { useMemo, useState } from 'react';
import styled, { useTheme } from 'styled-components';
import useSWR from 'swr';

import { AMBER_40, GRAY_40, RED_40 } from '../../../constants';
import {
  EMAIL_CONFIG_ENDPOINT,
  EmailConfig,
} from '../../../emails/shared/constants';
import { dataFetcher } from '../../../store';
import LoadingSpinner from '../../atoms/LoadingSpinner';
import Sparkline from '../../atoms/stats/Sparkline';
import { DataTable } from '../../blocks/DataTable';
import TimeSeriesChart from '../../blocks/stats/TimeSeriesChart';
import {
  BASELINE_WEEK_OPTIONS,
  ChangeRow,
  DISPLAY_START,
  DYNAMIC_SERIES,
  EmailStats,
  FETCH_FROM,
  MIN_WEEKLY_SENDS_FOR_DEVIATION,
  PREVIOUS_BATCHES_COMPARED,
  ROLLING_DAY_OPTIONS,
  TIMES_BASELINE_DOMAIN,
  TIMES_BASELINE_TICKS,
  buildBatchChart,
  buildDailyCharts,
  buildRollingSends,
  buildSendChanges,
  categoryLabel,
  buildOptOuts,
  buildRatios,
  buildTimeline,
  formatPercent,
  formatTimesBaseline,
  releaseMarker,
  seriesLabel,
} from './emailMonitoring';

const UNCATEGORIZED = 'uncategorized';
const ALL_CATEGORIES = 'ALL';
const SENT_SERIES_SHOWN = 10;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.large};
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

const Controls = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.small};
`;

const formatPerWeek = (value: number | null) =>
  value == null
    ? '—'
    : value < 10
      ? value.toFixed(1)
      : Math.round(value).toLocaleString();

const formatRatio = (value: number | null) =>
  value == null ? '—' : value.toFixed(2);

const FLAG_TAGS = {
  drop: { label: 'Dropped', color: RED_40 },
  rise: { label: 'Rose', color: AMBER_40 },
  new: { label: 'New', color: GRAY_40 },
};

const columnHelper = createColumnHelper<ChangeRow>();

function changeColumns({
  name,
  recentHeader,
  baselineHeader,
  rollingWeeks,
  formatValue,
}: {
  name: string;
  recentHeader: string;
  baselineHeader: string;
  rollingWeeks: number;
  formatValue: (value: number | null) => string;
}): ColumnDef<ChangeRow, any>[] {
  const textCell = (value: string) => (
    <Text type={TextTypes.Body6} tag="span">
      {value}
    </Text>
  );
  return [
    columnHelper.accessor('label', {
      header: name,
      cell: ({ getValue }) => textCell(getValue()),
    }),
    columnHelper.accessor('weekly', {
      header: 'Per week',
      cell: ({ getValue }) => (
        <Sparkline values={getValue()} highlightLast={rollingWeeks} />
      ),
    }),
    columnHelper.accessor('recent', {
      header: recentHeader,
      cell: ({ getValue }) => textCell(formatValue(getValue())),
    }),
    columnHelper.accessor('baseline', {
      header: baselineHeader,
      cell: ({ getValue }) => textCell(formatValue(getValue())),
    }),
    columnHelper.accessor('change', {
      header: 'Change',
      cell: ({ getValue }) => {
        const change = getValue();
        return textCell(change == null ? '—' : formatPercent(change * 100));
      },
    }),
    columnHelper.accessor('flag', {
      header: '',
      cell: ({ getValue }) => {
        const flag: ChangeRow['flag'] = getValue();
        return flag ? (
          <Tag
            appearance={TagAppearance.outline}
            size={TagSizes.small}
            color={FLAG_TAGS[flag].color}
          >
            {FLAG_TAGS[flag].label}
          </Tag>
        ) : null;
      },
    }),
  ];
}

const EmailMonitoringTab = () => {
  const theme = useTheme();
  const [rollingDays, setRollingDays] = useState(14);
  const [baselineWeeks, setBaselineWeeks] = useState(8);
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [batchView, setBatchView] = useState<'recipients' | 'comparison'>(
    'recipients',
  );

  const { data: stats, error } = useSWR<EmailStats>(
    `/api/matching/emails/stats/?date_from=${FETCH_FROM}`,
    dataFetcher,
  );
  const { data: config } = useSWR<EmailConfig>(
    EMAIL_CONFIG_ENDPOINT,
    dataFetcher,
  );

  const { seriesIds, categories } = useMemo(() => {
    const categoryOf = (id: string) =>
      id === DYNAMIC_SERIES
        ? DYNAMIC_SERIES
        : (config?.emails[id]?.notification_category ?? UNCATEGORIZED);
    const sentSinceStart = Object.fromEntries(
      Object.entries(stats?.daily ?? {}).map(([id, counts]) => [
        id,
        Object.entries(counts.sent)
          .filter(([day]) => day >= DISPLAY_START)
          .reduce((total, [, sent]) => total + sent, 0),
      ]),
    );
    const shown = Object.keys(sentSinceStart).filter(
      id => sentSinceStart[id] > 0,
    );
    return {
      seriesIds: shown
        .filter(
          id => category === ALL_CATEGORIES || categoryOf(id) === category,
        )
        .sort((a, b) => sentSinceStart[b] - sentSinceStart[a]),
      categories: [...new Set(shown.map(categoryOf))].sort(),
    };
  }, [stats, config, category]);

  const timeline = useMemo(() => buildTimeline(), []);
  const monitoring = useMemo(() => {
    if (!stats) return null;
    const automatedIds = seriesIds.filter(id => id !== DYNAMIC_SERIES);
    const categoryIds = Object.keys(stats.categories);
    return {
      daily: buildDailyCharts(
        timeline,
        stats,
        seriesIds,
        rollingDays,
        baselineWeeks,
      ),
      emailChanges: buildSendChanges(
        timeline,
        automatedIds,
        id => stats.daily[id].sent,
        seriesLabel,
        rollingDays,
        baselineWeeks,
      ),
      categoryChanges: buildSendChanges(
        timeline,
        categoryIds,
        id => stats.categories[id],
        categoryLabel,
        rollingDays,
        baselineWeeks,
      ),
      optOuts: buildOptOuts(timeline, stats.opt_outs, stats.released_at),
      categoryChart: buildRollingSends(
        timeline,
        categoryIds,
        id => stats.categories[id],
        rollingDays,
      ),
      ratios: buildRatios(timeline, stats, rollingDays, baselineWeeks),
      batches: buildBatchChart(stats, new Set(seriesIds)),
    };
  }, [timeline, stats, seriesIds, rollingDays, baselineWeeks]);

  if (error) {
    return (
      <Text color={theme.color.status.error}>Error loading email stats.</Text>
    );
  }
  if (!stats || !monitoring) return <LoadingSpinner />;

  const {
    daily,
    emailChanges,
    categoryChanges,
    categoryChart,
    optOuts,
    ratios,
    batches,
  } = monitoring;
  const series = seriesIds.map(id => ({ id, label: seriesLabel(id) }));
  const failedSeries = series.filter(line =>
    daily.failed.some(row => (row[line.id] ?? 0) > 0),
  );
  const marker = releaseMarker(stats.released_at);
  const recentHeader = `Last ${rollingDays} days`;
  const baselineHeader = `${baselineWeeks} weeks before`;

  return (
    <Panel>
      <Controls>
        <Select
          label="Category"
          value={category}
          options={[
            { value: ALL_CATEGORIES, label: 'All categories' },
            ...categories.map(value => ({ value, label: value })),
          ]}
          onValueChange={setCategory}
          placeholder="Category"
          maxWidth="240px"
          cannotError
        />
        <Select
          label="Compare the last"
          value={String(rollingDays)}
          options={ROLLING_DAY_OPTIONS.map(days => ({
            value: String(days),
            label: `${days} days`,
          }))}
          onValueChange={value => setRollingDays(Number(value))}
          placeholder="Compare the last"
          maxWidth="200px"
          cannotError
        />
        <Select
          label="With the"
          value={String(baselineWeeks)}
          options={BASELINE_WEEK_OPTIONS.map(weeks => ({
            value: String(weeks),
            label: `${weeks} weeks before`,
          }))}
          onValueChange={value => setBaselineWeeks(Number(value))}
          placeholder="With the"
          maxWidth="200px"
          cannotError
        />
      </Controls>

      <Section>
        <Text type={TextTypes.Heading6}>Automated emails</Text>
        <Text type={TextTypes.Body7}>
          Sends per week. The line covers the baseline and the compared days
          (shaded). Send counts follow how many people sign up, match and write,
          so check the ratios below before reading a change as a problem. Emails
          first sent less than two weeks before the compared days are marked
          new; for the others the baseline only counts days since their first
          send. Emulated sends count as sent.
        </Text>
        <DataTable
          columns={changeColumns({
            name: 'Email',
            recentHeader,
            baselineHeader,
            rollingWeeks: rollingDays / 7,
            formatValue: formatPerWeek,
          })}
          data={emailChanges}
        />
      </Section>

      <Section>
        <Text type={TextTypes.Heading6}>Sends per trigger</Text>
        <Text type={TextTypes.Body7}>
          How many emails or SMS go out per event that triggers them. Unlike
          send counts, this stays the same when signups or matches go up or
          down. Flagged at 25% or more once at least 20 events happened.
        </Text>
        <DataTable
          columns={changeColumns({
            name: 'Ratio',
            recentHeader,
            baselineHeader,
            rollingWeeks: rollingDays / 7,
            formatValue: formatRatio,
          })}
          data={ratios.rows}
        />
      </Section>

      <Section>
        <Text type={TextTypes.Heading6}>Notification categories</Text>
        <Text type={TextTypes.Body7}>
          Sends per week, automated and dynamic emails together. Every email
          counts under its current category, also when sent before the
          migration, so a drop after the release points to people turning a
          category off.
        </Text>
        <DataTable
          columns={changeColumns({
            name: 'Category',
            recentHeader,
            baselineHeader,
            rollingWeeks: rollingDays / 7,
            formatValue: formatPerWeek,
          })}
          data={categoryChanges}
        />
      </Section>

      <TimeSeriesChart
        title={`Sent emails per notification category (last ${rollingDays} days)`}
        description={`Each point is the total sent in the ${rollingDays} days up to that day, on a log scale. A mass send-out raises the line on its day and lowers it again ${rollingDays} days later.`}
        rows={categoryChart}
        series={categoryChanges.map(({ id, label }) => ({ id, label }))}
        marker={marker}
        allowDecimals={false}
        logScale
      />
      <TimeSeriesChart
        title="Opt-outs since the release (cumulative)"
        description="Settings switched off after the release, per category and channel, counted from the day they were switched off. Opt-outs carried over from the old settings are in the legend. Switching a setting back on removes it from the whole line."
        rows={optOuts.rows}
        series={optOuts.series}
        marker={marker}
        allowDecimals={false}
      />
      <TimeSeriesChart
        title={`Sends per trigger (last ${rollingDays} days)`}
        description={`Each point is the ratio over the ${rollingDays} days up to that day.`}
        rows={ratios.chart}
        series={ratios.series}
        formatValue={value => value.toFixed(2)}
        marker={marker}
      />
      <TimeSeriesChart
        title={`Sent emails (last ${rollingDays} days)`}
        description={`Each point is the total sent in the ${rollingDays} days up to that day, on a log scale. Only the ${SENT_SERIES_SHOWN} most-sent emails are shown at first; click a legend entry to show or hide it.`}
        rows={daily.sent}
        series={series}
        initiallyVisible={SENT_SERIES_SHOWN}
        marker={marker}
        allowDecimals={false}
        logScale
      />
      <TimeSeriesChart
        title="Deviation from baseline"
        description={`Sends in the last ${rollingDays} days against the ${baselineWeeks} weeks before them, on a log scale so halving and doubling look equally big. Only shown while an email averages at least ${MIN_WEEKLY_SENDS_FOR_DEVIATION} sends a week.`}
        rows={daily.deviation}
        series={series}
        formatValue={formatTimesBaseline}
        marker={marker}
        referenceY={1}
        yDomain={TIMES_BASELINE_DOMAIN}
        ticks={TIMES_BASELINE_TICKS}
        logScale
      />
      <div>
        <Select
          label="Mass emails"
          value={batchView}
          options={[
            { value: 'recipients', label: 'Recipients per send-out' },
            {
              value: 'comparison',
              label: `Compared with the previous ${PREVIOUS_BATCHES_COMPARED}`,
            },
          ]}
          onValueChange={value =>
            setBatchView(value as 'recipients' | 'comparison')
          }
          placeholder="Mass emails"
          maxWidth="320px"
          cannotError
        />
      </div>
      {batchView === 'recipients' ? (
        <TimeSeriesChart
          title="Mass email send-outs"
          description="One point per send-out of the weekly community email and of dynamic emails (all dynamic emails sent on one day count as one send-out)."
          rows={batches.recipients}
          series={batches.series}
          getDetail={batches.getDetail}
          marker={marker}
          allowDecimals={false}
          logScale
          sparse
        />
      ) : (
        <TimeSeriesChart
          title="Mass email send-outs"
          description={`Each send-out against the average of the ${PREVIOUS_BATCHES_COMPARED} before it.`}
          rows={batches.comparison}
          series={batches.series}
          getDetail={batches.getDetail}
          formatValue={formatTimesBaseline}
          marker={marker}
          referenceY={1}
          yDomain={TIMES_BASELINE_DOMAIN}
          ticks={TIMES_BASELINE_TICKS}
          logScale
          sparse
        />
      )}
      <TimeSeriesChart
        title="Failed sends per day"
        description="Only emails that failed at least once since 1 Jan 2026."
        rows={daily.failed}
        series={failedSeries}
        marker={marker}
        allowDecimals={false}
      />
    </Panel>
  );
};

export default EmailMonitoringTab;
