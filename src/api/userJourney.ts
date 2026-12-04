import { apiFetch } from './helpers';

export type PartitionBucket = {
  list_id: string;
  label: string;
  description: string;
};

/** Layout-only grouping of cells. Holds either buckets or nested groups, never both. */
export type PartitionGroup = {
  id: string;
  title: string;
  /** Rendering default only: the group starts closed. */
  collapsed: boolean;
  buckets: PartitionBucket[];
  groups: PartitionGroup[];
};

export type PartitionPhase = {
  id: string;
  title: string;
  subtitle: string;
  /** Every cell of the phase, flat and in display order — what the phase total sums. */
  buckets: PartitionBucket[];
  /** Layout tree over the same cells; empty when the phase is drawn flat. */
  groups: PartitionGroup[];
};

export type PartitionRollup = {
  list_id: string;
  label: string;
  description: string;
  members: string[];
};

export type PartitionDefinitionPayload = {
  id: string;
  title: string;
  description: string;
  baseline_list_id: string;
  phases: PartitionPhase[];
  rollups: PartitionRollup[];
};

export type UserJourneyUserType = 'learner' | 'volunteer';

export type UserJourneyV5Response = {
  definition: PartitionDefinitionPayload;
  start_date: string;
  end_date: string;
  user_type: UserJourneyUserType | null;
  partition_id: string;
  baseline_list_id: string;
  baseline_count: number;
  counts: Record<string, number>;
  rollup_counts: Record<string, number>;
  summed_count: number;
  balanced: boolean;
  uncovered_count: number;
  uncovered_ids: number[];
  outside_baseline_count: number;
  outside_baseline_ids: number[];
  overlap_counts: Record<string, number>;
  overlap_ids: Record<string, number[]>;
};

export type UserJourneyV5Request = {
  start_date?: string;
  end_date?: string;
  user_type?: UserJourneyUserType;
};

export type UserJourneyV5DefinitionResponse = {
  definition: PartitionDefinitionPayload;
};

/**
 * The journey shape only — no counting, so it returns immediately.
 *
 * Fetched separately from the counts so the page can paint the whole journey while the
 * bucket queries are still running. The definition still comes from the server; keeping
 * a copy in the client is what let V4's `buckets.ts` drift from the queries.
 */
export function fetchUserJourneyV5Definition(): Promise<UserJourneyV5DefinitionResponse> {
  return apiFetch<UserJourneyV5DefinitionResponse>(
    '/api/matching/users/statistics/user_journey_v5/definition/',
    { method: 'GET' },
  );
}

export function fetchUserJourneyV5(
  body: UserJourneyV5Request = {},
): Promise<UserJourneyV5Response> {
  return apiFetch<UserJourneyV5Response>(
    '/api/matching/users/statistics/user_journey_v5/',
    {
      method: 'POST',
      body,
    },
  );
}
