import { apiFetch } from './helpers';
import type { ProfileBucket, SplitCount } from './profileStatistics';

/** Mirrors `LocationStatisticsResponseSerializer` in back/management/api/user_advanced_statistics.py. */

/** An independent city (Leipzig) or a rural district (Landkreis Leipzig). */
export type DistrictCount = SplitCount & {
  /** Official 5-digit code (AGS); matches `district_code` in de-districts.geo.json. */
  code: string;
  name: string;
  state: string;
};

export type StateCount = SplitCount & { name: string };

export type LocationStatistics = {
  start_date: string;
  end_date: string;
  users: SplitCount;
  /** Partition: the buckets sum to `users`. */
  residence: {
    germany_with_postcode: SplitCount;
    /** The postcode is optional. */
    germany_without_postcode: SplitCount;
    germany_unrecognised_postcode: SplitCount;
    other_country: SplitCount;
    country_not_set: SplitCount;
  };
  /** Partition of all users, largest first; `not_set` is always last. Not postcode-based: always sent. */
  country_of_residence: ProfileBucket[];
  /** False without the Personal details permission; `districts` and `states` are then empty. */
  areas_visible: boolean;
  /** A 5-digit postcode no district table lists. Districts + this = germany_with_postcode. */
  unmatched_postcodes: SplitCount;
  /** Exact counts, only districts with users. */
  districts: DistrictCount[];
  /** All 16, in official order. */
  states: StateCount[];
};

export const LOCATION_STATISTICS_URL =
  '/api/matching/users/statistics/location/';

export const fetchLocationStatistics = (startDate: string, endDate: string) =>
  apiFetch<LocationStatistics>(
    `${LOCATION_STATISTICS_URL}?${new URLSearchParams({ start_date: startDate, end_date: endDate })}`,
  );
