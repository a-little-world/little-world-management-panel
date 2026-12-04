import { RED_40 } from '../constants';

/** Fill for the part of a stage bar that left by deleting the account. */
const DELETED_SEGMENT_COLOR = RED_40;

/**
 * Consecutive API bucket rows merged into one funnel step (single cumulative subtraction).
 * `label` is the row title; segment labels come from bucketMetaMap via bucket keys.
 */
export type FunnelMergeGroup = {
  buckets: string[];
  label: string;
};

export type RawBucket = { name: string; count: number };

type MergedFunnelRow = {
  name: string;
  count: number;
  __mergeMeta: {
    bucketKeys: string[];
    segmentCounts: { bucketKey: string; count: number }[];
  };
};

type FunnelBucketRow = RawBucket | MergedFunnelRow;

function isMergedFunnelRow(row: FunnelBucketRow): row is MergedFunnelRow {
  return '__mergeMeta' in row && row.__mergeMeta != null;
}

function mergeConsecutiveBuckets(
  data: RawBucket[],
  mergeGroups: FunnelMergeGroup[] = [],
): FunnelBucketRow[] {
  if (!mergeGroups.length || !data?.length) return data;
  let rows: FunnelBucketRow[] = data.slice();
  for (const group of mergeGroups) {
    const { buckets, label } = group;
    const n = buckets.length;
    if (n < 2) continue;
    for (let i = 0; i <= rows.length - n; i++) {
      const match = buckets.every((b, j) => {
        const row = rows[i + j];
        return !isMergedFunnelRow(row) && row?.name === b;
      });
      if (!match) continue;
      const slice = rows.slice(i, i + n) as RawBucket[];
      const totalCount = slice.reduce((s, r) => s + r.count, 0);
      const merged: MergedFunnelRow = {
        name: label,
        __mergeMeta: {
          bucketKeys: buckets,
          segmentCounts: buckets.map((b, j) => ({
            bucketKey: b,
            count: slice[j].count,
          })),
        },
        count: totalCount,
      };
      rows.splice(i, n, merged);
      break;
    }
  }
  return rows;
}

export type FunnelBarSegment = {
  label: string;
  count: number;
  fraction: number;
  /** Explicit fill; segments without one use the bar's own color. */
  color?: string;
};

export type FunnelBarRow = {
  name: string;
  count: number;
  longDescription: string;
  percentage: number;
  description?: string;
  /** Extra line under the description (e.g. the stage's deleted accounts). */
  detail?: string;
  segments?: FunnelBarSegment[];
};

export type BucketDisplayMeta = {
  label: string;
  description?: string;
};

export function modifyData(
  data: RawBucket[],
  options: {
    mergeGroups?: FunnelMergeGroup[];
    bucketMetaMap?: Record<string, BucketDisplayMeta>;
    /** stage = bar shows membership count; dropout = bar shows remaining after subtract */
    mode?: 'stage' | 'dropout';
    /** Stage funnels only: stage list id → its dropout list id (a part of that bar). */
    dropouts?: Record<string, string>;
  } = {},
): FunnelBarRow[] {
  const {
    mergeGroups = [],
    bucketMetaMap = {},
    mode = 'dropout',
    dropouts = {},
  } = options;

  if (mode === 'stage') {
    return modifyStageData(data, bucketMetaMap, dropouts);
  }

  const mergedInput = mergeConsecutiveBuckets(data, mergeGroups);

  const modifiedData: FunnelBarRow[] = [];
  const topCount = mergedInput[0].count;
  let currentCount = topCount;

  mergedInput.forEach((item, index) => {
    if (index !== 0) {
      currentCount -= item.count;
    }
    const percentage = Math.round((currentCount / topCount) * 100);
    const meta = bucketMetaMap[item.name];
    const displayName = meta.label;

    let longDescription = `${index !== 0 ? '-' : ''} ${item.name} (${
      item.count
    }) = ${currentCount} (${percentage}%)`;

    if (isMergedFunnelRow(item)) {
      const parts = item.__mergeMeta.segmentCounts.map(s => {
        const lbl = bucketMetaMap[s.bucketKey].label;
        return `${lbl} (${s.count})`;
      });
      longDescription = `${index !== 0 ? '-' : ''} ${parts.join(' · ')} = ${currentCount} (${percentage}%)`;
    }

    const row: FunnelBarRow = {
      name: displayName,
      count: currentCount,
      longDescription,
      percentage,
      description: meta?.description,
    };

    if (isMergedFunnelRow(item)) {
      const totalSeg = item.__mergeMeta.segmentCounts.reduce(
        (s, x) => s + x.count,
        0,
      );
      row.segments = item.__mergeMeta.segmentCounts.map(s => ({
        label: bucketMetaMap[s.bucketKey].label,
        count: s.count,
        fraction: totalSeg > 0 ? s.count / totalSeg : 0,
      }));
      row.description = row.segments
        .map(s => `${s.label}: ${s.count} (${Math.round(s.fraction * 100)}%)`)
        .join(' · ');
    }

    modifiedData.push(row);
  });
  return modifiedData;
}

/**
 * "663 deleted accounts in this cohort: 252 before completing onboarding (red on
 * the bars), 411 after (counted as onboarded)." Null when the counts are missing.
 */
export function deletedSummaryText(
  buckets: RawBucket[],
  ids: { total: string; afterOnboarding: string },
): string | null {
  const counts = new Map(buckets.map(b => [b.name, b.count]));
  const total = counts.get(ids.total);
  const after = counts.get(ids.afterOnboarding);
  if (total === undefined || after === undefined) return null;
  return (
    `${total} deleted accounts in this cohort: ${total - after} before completing ` +
    `onboarding (red on the bars), ${after} after (counted as onboarded).`
  );
}

/**
 * Share as a percent with one decimal. A positive count never reads as 0%:
 * anything under 0.1% is shown as "<0.1%".
 */
function formatShare(count: number, share: number): string {
  const pct = share * 100;
  if (count > 0 && pct < 0.1) return '<0.1%';
  return `${Number(pct.toFixed(1))}%`;
}

/**
 * Stage funnel: each bar is the membership count of that stage.
 *
 * A stage's dropout (e.g. accounts deleted at that stage) is a subset of the
 * stage, so it is drawn as a part of the bar, never as a bar of its own —
 * a separate bar would break the funnel's monotonic shape. Dropout rows in
 * ``data`` are consumed here and not rendered as bars.
 */
function modifyStageData(
  data: RawBucket[],
  bucketMetaMap: Record<string, BucketDisplayMeta>,
  dropouts: Record<string, string>,
): FunnelBarRow[] {
  if (!data?.length) return [];
  const counts = new Map(data.map(item => [item.name, item.count]));
  const dropoutIds = new Set(Object.values(dropouts));
  const stages = data.filter(item => !dropoutIds.has(item.name));
  const topCount = stages[0]?.count || 1;

  return stages.map(item => {
    const meta = bucketMetaMap[item.name];
    const percentage = Math.round((item.count / topCount) * 100);
    const row: FunnelBarRow = {
      name: meta?.label ?? item.name,
      count: item.count,
      percentage,
      description: meta?.description,
      longDescription: `${item.name} (${item.count}) = ${percentage}% of cohort`,
    };

    const dropoutId = dropouts[item.name];
    const dropoutCount = dropoutId ? counts.get(dropoutId) : undefined;
    if (dropoutId && dropoutCount !== undefined) {
      const dropoutLabel = bucketMetaMap[dropoutId]?.label ?? dropoutId;
      const share = item.count > 0 ? dropoutCount / item.count : 0;
      row.detail = `${dropoutLabel}: ${dropoutCount} (${formatShare(dropoutCount, share)} of this stage)`;
      row.segments = [
        {
          // Not "not deleted": this includes accounts deleted at a later stage, and
          // on Onboarding started, accounts painted on an earlier bar.
          label: 'Others who reached this stage',
          count: item.count - dropoutCount,
          fraction: 1 - share,
        },
        {
          label: dropoutLabel,
          count: dropoutCount,
          fraction: share,
          color: DELETED_SEGMENT_COLOR,
        },
      ];
    }
    return row;
  });
}

export function modifyDataToPercentages(data: RawBucket[]) {
  const modifiedData: Array<Record<string, unknown>> = [];
  const baseline =
    data.find(item => item.name === 'funnel__all') ??
    data.find(item => item.name === 'all');
  const topCount = baseline?.count;
  if (topCount == null) return [];
  //console.log("TOP COUNT", topCount);
  var summed = 0;
  data.forEach((item, index) => {
    //console.log("ITEM", item);
    if (item.name !== 'all' && item.name !== 'funnel__all') {
      modifiedData.push({
        name: item.name,
        count: parseFloat(((item.count / topCount) * 100).toFixed(2)),
        description: `${item.name} (${item.count}) = ${Math.round(
          (item.count / topCount) * 100,
        )}%`,
      });

      summed += item.count;
    }
  });

  modifiedData.push({
    name: baseline?.name ?? 'all',
    count: parseFloat((((topCount - summed) / topCount) * 100).toFixed(2)),
    description: `sum (${summed}) = ${Math.round((summed / topCount) * 100)}%`,
  });

  //console.log("MODIFIED DATA", modifiedData[modifiedData.length - 1]);

  return modifiedData;
}

export function modifyDataToPercentagesNonCummulative(data: RawBucket[]) {
  const modifiedData: unknown[] = [];
  const topCount = data[0].count;
  let currentCount = topCount;
  let lastName = '';

  data.forEach((item, index) => {
    if (index !== 0) {
      currentCount -= item.count;
    }
  });
}
