import { apiFetch } from './helpers';

/** Mirrors `ProfileStatisticsResponseSerializer` in back/management/api/user_advanced_statistics.py. */

export type SplitCount = {
  total: number;
  volunteers: number;
  learners: number;
};

export type ProfileChoice = { value: string; label: string };

export type ProfileBucket = SplitCount & ProfileChoice;

/** A partition of all users: buckets sum to `users.total`. */
export type ProfileDistribution = {
  buckets: ProfileBucket[];
  balanced: boolean;
  uncovered_count: number;
};

export type ProfileCrossTab = {
  columns: ProfileChoice[];
  rows: (ProfileChoice & { users: SplitCount; cells: ProfileBucket[] })[];
  balanced: boolean;
};

export type ProfileGroupBucket = ProfileChoice & { count: number };

export type ProfileStatistics = {
  start_date: string;
  end_date: string;
  users: SplitCount;
  phone_number_provided: SplitCount;
  gender: ProfileDistribution;
  partner_gender: ProfileDistribution;
  /** Rows: own gender. Columns: partner gender. */
  gender_by_partner_gender: ProfileCrossTab;
  /** Groups learners belong to. Multi-valued: a learner counts once per group. */
  learner_groups: { users: number; buckets: ProfileGroupBucket[] };
  /** Group volunteers want to be matched with. A partition of volunteers. */
  volunteer_wanted_group: {
    users: number;
    buckets: ProfileGroupBucket[];
    balanced: boolean;
    uncovered_count: number;
  };
  /** Multi-valued: a user counts once per language. */
  languages: ProfileBucket[];
  /** Multi-valued: a user counts once per interest. Every option, largest first. */
  interests: { buckets: ProfileBucket[]; none_selected: SplitCount };
};

export const PROFILE_STATISTICS_URL = '/api/matching/users/statistics/profile/';

export const fetchProfileStatistics = (startDate: string, endDate: string) =>
  apiFetch<ProfileStatistics>(
    `${PROFILE_STATISTICS_URL}?${new URLSearchParams({ start_date: startDate, end_date: endDate })}`,
  );
