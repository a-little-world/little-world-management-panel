import emailData from '../../../emails/data';
import { formatLocalDateYmd } from '../../atoms/DateRangePicker';
import { TimeSeriesRow } from '../../blocks/stats/TimeSeriesChart';

type DayCounts = Record<string, number>;

export interface EmailStats {
  daily: Record<string, { sent: DayCounts; failed: DayCounts }>;
  batches: { series: string; template: string; day: string; sent: number }[];
  categories: Record<string, DayCounts>;
  events: Record<string, DayCounts>;
  opt_outs: Record<string, DayCounts>;
  released_at: string | null;
}

export interface ChangeRow {
  id: string;
  label: string;
  /** Per week over the baseline and the compared days; empty before the first send. */
  weekly: (number | null)[];
  recent: number | null;
  baseline: number | null;
  change: number | null;
  flag: 'drop' | 'rise' | 'new' | null;
}

export const DISPLAY_START = '2026-01-01';
export const ROLLING_DAY_OPTIONS = [7, 14, 28];
export const BASELINE_WEEK_OPTIONS = [4, 8, 12];
// Below this a single extra send is already a big percentage
export const MIN_WEEKLY_SENDS_FOR_DEVIATION = 10;
export const PREVIOUS_BATCHES_COMPARED = 8;
export const DYNAMIC_SERIES = 'dynamic';
const FLAG_MIN_CHANGE = 0.25;
const RATIO_FLAG_MIN_EVENTS = 20;
// An email sent for fewer days than this has no meaningful baseline yet
const MIN_BASELINE_DAYS = 14;
// "Times the baseline" on a log axis: halving and doubling are equally far from 1
export const TIMES_BASELINE_TICKS = [1 / 8, 1 / 4, 1 / 2, 1, 2, 4, 8];
export const TIMES_BASELINE_DOMAIN: [number, number] = [1 / 8, 8];
// Stands in for "nothing sent", which a log axis cannot show
const NOTHING_SENT = 0.01;
const DAY_MS = 86_400_000;

export const RATIOS = [
  {
    id: 'm011-per-match',
    label: 'M011 - New Match per new match',
    sends: { email: 'automatic-emails-m011' },
    per: 'new_matches',
  },
  {
    id: 'u001-per-signup',
    label: 'U001 - Verify Email per signup',
    sends: { email: 'automatic-emails-u001' },
    per: 'signups',
  },
  {
    id: 'm001-per-proposal',
    label: 'M001 - Confirm Match per match proposal',
    sends: { email: 'automatic-emails-m001' },
    per: 'match_proposals',
  },
  {
    id: 'm021-per-message',
    label: 'M021 - New Messages per chat message',
    sends: { email: 'automatic-emails-m021' },
    per: 'chat_messages',
  },
  {
    id: 'sms-per-match',
    label: 'Sent SMS per new match',
    sends: { event: 'sms_sent' },
    per: 'new_matches',
  },
] as const;

const toX = (day: string) => Date.parse(`${day}T00:00:00Z`);
const toDay = (x: number) => new Date(x).toISOString().slice(0, 10);

export const releaseMarker = (releasedAt: string | null) =>
  releasedAt
    ? { x: toX(releasedAt.slice(0, 10)), label: 'Release' }
    : undefined;

export const FETCH_FROM = toDay(
  toX(DISPLAY_START) -
    (Math.max(...ROLLING_DAY_OPTIONS) +
      Math.max(...BASELINE_WEEK_OPTIONS) * 7) *
      DAY_MS,
);

export const seriesLabel = (id: string) =>
  id === DYNAMIC_SERIES
    ? 'Dynamic emails'
    : ((emailData as Record<string, { label?: string }>)[id]?.label ?? id);

const CATEGORY_LABELS: Record<string, string> = {
  uncategorized: 'No category (sent regardless of settings)',
  unknown: 'Unknown (deleted dynamic email)',
};

export const categoryLabel = (id: string) =>
  CATEGORY_LABELS[id] ??
  id.charAt(0).toUpperCase() + id.slice(1).replaceAll('_', ' ');

export const formatPercent = (value: number) =>
  `${value > 0 ? '+' : ''}${Math.round(value)}%`;

export const formatTimesBaseline = (times: number) =>
  times <= NOTHING_SENT ? '-100%' : formatPercent((times - 1) * 100);

const timesBaseline = (value: number, baseline: number) =>
  Math.max(value / baseline, NOTHING_SENT);

// Today is still incomplete and would make every line drop at the end
function daysUntilYesterday() {
  const days: string[] = [];
  const today = toX(formatLocalDateYmd(new Date()));
  for (let x = toX(FETCH_FROM); x < today; x += DAY_MS) days.push(toDay(x));
  return days;
}

/** Running totals: the sum of the `length` days before day index `end` is `sums[end] - sums[end - length]`. */
type RunningTotals = number[];

export function buildTimeline() {
  const days = daysUntilYesterday();
  const runningTotals = (counts: DayCounts = {}): RunningTotals => {
    const sums = [0];
    days.forEach(day => sums.push(sums[sums.length - 1] + (counts[day] ?? 0)));
    return sums;
  };
  return { days, runningTotals };
}

export type Timeline = ReturnType<typeof buildTimeline>;

const sumOfDays = (totals: RunningTotals, end: number, length: number) =>
  totals[end] - totals[Math.max(0, end - length)];

const firstSendDay = (totals: RunningTotals) =>
  Math.max(0, totals.findIndex(total => total > 0) - 1);

/** Sends per day in the `baselineDays` before `windowStart`, counting only days since the first send. */
function baselinePerDay(
  totals: RunningTotals,
  windowStart: number,
  baselineDays: number,
  firstSend: number,
) {
  const start = Math.max(windowStart - baselineDays, firstSend);
  const days = windowStart - start;
  return days >= MIN_BASELINE_DAYS
    ? (totals[windowStart] - totals[start]) / days
    : null;
}

/** One value per 7 days over the last `days` days; weeks before the one with `fromDay` stay empty. */
function weekly(
  timeline: Timeline,
  days: number,
  value: (weekEnd: number) => number | null,
  fromDay = 0,
): (number | null)[] {
  const end = timeline.days.length;
  return Array.from({ length: days / 7 }, (_, week) => {
    const weekEnd = end - days + (week + 1) * 7;
    return weekEnd > fromDay ? value(weekEnd) : null;
  });
}

function displayedDays(timeline: Timeline) {
  const first = timeline.days.indexOf(DISPLAY_START);
  return timeline.days.slice(first).map((day, offset) => ({
    x: toX(day),
    day,
    end: first + offset + 1,
  }));
}

export function buildDailyCharts(
  timeline: Timeline,
  stats: EmailStats,
  seriesIds: string[],
  rollingDays: number,
  baselineWeeks: number,
) {
  const baselineDays = baselineWeeks * 7;
  const totals = Object.fromEntries(
    seriesIds.map(id => [id, timeline.runningTotals(stats.daily[id].sent)]),
  );
  const firstSends = Object.fromEntries(
    seriesIds.map(id => [id, firstSendDay(totals[id])]),
  );
  const sent: TimeSeriesRow[] = [];
  const deviation: TimeSeriesRow[] = [];
  const failed: TimeSeriesRow[] = [];

  displayedDays(timeline).forEach(({ x, day, end }) => {
    const sentRow: TimeSeriesRow = { x };
    const deviationRow: TimeSeriesRow = { x };
    const failedRow: TimeSeriesRow = { x };
    seriesIds.forEach(id => {
      const recent = sumOfDays(totals[id], end, rollingDays);
      const perDay = baselinePerDay(
        totals[id],
        end - rollingDays,
        baselineDays,
        firstSends[id],
      );
      sentRow[id] = recent;
      deviationRow[id] =
        perDay != null && perDay * 7 >= MIN_WEEKLY_SENDS_FOR_DEVIATION
          ? timesBaseline(recent, perDay * rollingDays)
          : null;
      failedRow[id] = stats.daily[id].failed[day] ?? 0;
    });
    sent.push(sentRow);
    deviation.push(deviationRow);
    failed.push(failedRow);
  });
  return { sent, deviation, failed };
}

const FLAG_ORDER = { drop: 2, rise: 2, new: 1 };
const flagRank = (row: ChangeRow) => (row.flag ? FLAG_ORDER[row.flag] : 0);

const flaggedFirst = (a: ChangeRow, b: ChangeRow) =>
  flagRank(b) - flagRank(a) ||
  Math.abs(b.change ?? 0) - Math.abs(a.change ?? 0);

const flagFor = (
  change: number | null,
  significant: boolean,
): ChangeRow['flag'] =>
  change == null || !significant || Math.abs(change) < FLAG_MIN_CHANGE
    ? null
    : change < 0
      ? 'drop'
      : 'rise';

/** Sends per week in the rolling window against the baseline; flags changes chance doesn't explain. */
export function buildRollingSends(
  timeline: Timeline,
  ids: string[],
  sendsOf: (id: string) => DayCounts,
  rollingDays: number,
) {
  const totals = Object.fromEntries(
    ids.map(id => [id, timeline.runningTotals(sendsOf(id))]),
  );
  return displayedDays(timeline).map(({ x, end }) => {
    const row: TimeSeriesRow = { x };
    ids.forEach(id => {
      row[id] = sumOfDays(totals[id], end, rollingDays);
    });
    return row;
  });
}

/** Opt-outs made after the release, cumulative; the ones the migration carried over go in the label. */
export function buildOptOuts(
  timeline: Timeline,
  optOuts: Record<string, DayCounts>,
  releasedAt: string | null,
) {
  const releaseDay = releasedAt?.slice(0, 10) ?? DISPLAY_START;
  const ids = Object.keys(optOuts);
  const totals = Object.fromEntries(
    ids.map(id => [id, timeline.runningTotals(optOuts[id])]),
  );
  const carriedOver = Object.fromEntries(
    ids.map(id => [
      id,
      Object.entries(optOuts[id])
        .filter(([day]) => day <= releaseDay)
        .reduce((total, [, count]) => total + count, 0),
    ]),
  );
  const rows = displayedDays(timeline)
    .filter(({ day }) => day >= releaseDay)
    .map(({ x, end }) => {
      const row: TimeSeriesRow = { x };
      ids.forEach(id => {
        row[id] = totals[id][end] - carriedOver[id];
      });
      return row;
    });
  const latest = rows[rows.length - 1] ?? {};
  return {
    rows,
    series: ids
      .sort((a, b) => (latest[b] ?? 0) - (latest[a] ?? 0))
      .map(id => ({
        id,
        label: `${optOutLabel(id)} (${carriedOver[id].toLocaleString()} carried over)`,
      })),
  };
}

export const optOutLabel = (id: string) => {
  const [category, channel] = id.split('/');
  return `${categoryLabel(category)} · ${channel.replace('_', '-')}`;
};

export function buildSendChanges(
  timeline: Timeline,
  ids: string[],
  sendsOf: (id: string) => DayCounts,
  labelOf: (id: string) => string,
  rollingDays: number,
  baselineWeeks: number,
): ChangeRow[] {
  const end = timeline.days.length;
  const baselineDays = baselineWeeks * 7;
  return ids
    .map(id => {
      const totals = timeline.runningTotals(sendsOf(id));
      const firstSend = firstSendDay(totals);
      const recent = sumOfDays(totals, end, rollingDays);
      const perDay = baselinePerDay(
        totals,
        end - rollingDays,
        baselineDays,
        firstSend,
      );
      const row = {
        id,
        label: labelOf(id),
        weekly: weekly(
          timeline,
          rollingDays + baselineDays,
          weekEnd => sumOfDays(totals, weekEnd, 7),
          firstSend,
        ),
        recent: (recent / rollingDays) * 7,
      };
      if (perDay == null) {
        return { ...row, baseline: null, change: null, flag: 'new' as const };
      }
      const expected = perDay * rollingDays;
      return {
        ...row,
        baseline: perDay * 7,
        change: expected > 0 ? recent / expected - 1 : null,
        flag: null,
      };
    })
    .sort(flaggedFirst);
}

export function buildRatios(
  timeline: Timeline,
  stats: EmailStats,
  rollingDays: number,
  baselineWeeks: number,
) {
  const end = timeline.days.length;
  const baselineDays = baselineWeeks * 7;
  const measured = RATIOS.map(ratio => ({
    ...ratio,
    sends: timeline.runningTotals(
      'email' in ratio.sends
        ? stats.daily[ratio.sends.email]?.sent
        : stats.events[ratio.sends.event],
    ),
    events: timeline.runningTotals(stats.events[ratio.per]),
  }));
  const ratioOver = (
    { sends, events }: (typeof measured)[number],
    windowEnd: number,
    length: number,
  ) => {
    const eventCount = sumOfDays(events, windowEnd, length);
    return eventCount ? sumOfDays(sends, windowEnd, length) / eventCount : null;
  };

  const rows: ChangeRow[] = measured
    .map(ratio => {
      const recent = ratioOver(ratio, end, rollingDays);
      const baseline = ratioOver(ratio, end - rollingDays, baselineDays);
      const change = recent != null && baseline ? recent / baseline - 1 : null;
      const enoughEvents =
        sumOfDays(ratio.events, end, rollingDays) >= RATIO_FLAG_MIN_EVENTS;
      return {
        id: ratio.id,
        label: ratio.label,
        weekly: weekly(timeline, rollingDays + baselineDays, weekEnd =>
          ratioOver(ratio, weekEnd, 7),
        ),
        recent,
        baseline,
        change,
        flag: flagFor(change, enoughEvents),
      };
    })
    .sort(flaggedFirst);

  const chart = displayedDays(timeline).map(({ x, end: dayEnd }) => {
    const row: TimeSeriesRow = { x };
    measured.forEach(ratio => {
      row[ratio.id] = ratioOver(ratio, dayEnd, rollingDays);
    });
    return row;
  });

  return {
    rows,
    chart,
    series: RATIOS.map(({ id, label }) => ({ id, label })),
  };
}

export function buildBatchChart(stats: EmailStats, seriesIds: Set<string>) {
  // Dynamic emails sent on the same day (e.g. one per audience) count as one send-out
  const sendOuts = new Map<
    string,
    { series: string; day: string; sent: number; templates: string[] }
  >();
  stats.batches
    .filter(batch => seriesIds.has(batch.series))
    .forEach(batch => {
      const key = `${batch.series}|${batch.day}`;
      const sendOut = sendOuts.get(key) ?? {
        series: batch.series,
        day: batch.day,
        sent: 0,
        templates: [],
      };
      sendOut.sent += batch.sent;
      sendOut.templates.push(batch.template);
      sendOuts.set(key, sendOut);
    });

  const recipients = new Map<number, TimeSeriesRow>();
  const comparison = new Map<number, TimeSeriesRow>();
  const details = new Map<string, string>();
  const previousBySeries = new Map<string, number[]>();
  [...sendOuts.values()]
    .sort((a, b) => a.day.localeCompare(b.day))
    .forEach(sendOut => {
      const previous = previousBySeries.get(sendOut.series) ?? [];
      previousBySeries.set(
        sendOut.series,
        [...previous, sendOut.sent].slice(-PREVIOUS_BATCHES_COMPARED),
      );
      if (sendOut.day < DISPLAY_START) return;

      const x = toX(sendOut.day);
      const average =
        previous.reduce((total, sent) => total + sent, 0) / previous.length;
      recipients.set(x, {
        ...(recipients.get(x) ?? { x }),
        [sendOut.series]: sendOut.sent,
      });
      comparison.set(x, {
        ...(comparison.get(x) ?? { x }),
        [sendOut.series]: previous.length
          ? timesBaseline(sendOut.sent, average)
          : null,
      });
      if (sendOut.series === DYNAMIC_SERIES) {
        details.set(`${sendOut.series}|${x}`, sendOut.templates.join(', '));
      }
    });

  const byX = (a: TimeSeriesRow, b: TimeSeriesRow) => a.x - b.x;
  return {
    recipients: [...recipients.values()].sort(byX),
    comparison: [...comparison.values()].sort(byX),
    series: [...previousBySeries.keys()].map(id => ({
      id,
      label: seriesLabel(id),
    })),
    getDetail: (seriesId: string, x: number) => details.get(`${seriesId}|${x}`),
  };
}
