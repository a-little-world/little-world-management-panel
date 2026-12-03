import { apiFetch } from './helpers';
import type {
  PartitionDefinitionPayload,
  UserJourneyV5Response,
} from './userJourney';

export type MatchJourneyMatchType = 'standard' | 'random_call';

/** Every match-journey version serves the same shapes; only the partition differs. */
export type MatchJourneyVersion = 'v5' | 'v6';

export type MatchJourneyDefinitionResponse = {
  definition: PartitionDefinitionPayload;
};

export type MatchJourneyResponse = Omit<
  UserJourneyV5Response,
  'start_date' | 'end_date' | 'user_type'
> & {
  start_date: string | null;
  end_date: string | null;
  match_type: MatchJourneyMatchType | null;
};

export type MatchJourneyRequest = {
  start_date?: string | null;
  end_date?: string | null;
  match_type?: MatchJourneyMatchType;
};

export function fetchMatchJourneyDefinition(
  version: MatchJourneyVersion,
): Promise<MatchJourneyDefinitionResponse> {
  return apiFetch<MatchJourneyDefinitionResponse>(
    `/api/matching/users/statistics/match_journey_${version}/definition/`,
    { method: 'GET' },
  );
}

export function fetchMatchJourney(
  version: MatchJourneyVersion,
  body: MatchJourneyRequest = {},
): Promise<MatchJourneyResponse> {
  return apiFetch<MatchJourneyResponse>(
    `/api/matching/users/statistics/match_journey_${version}/`,
    {
      method: 'POST',
      body,
    },
  );
}
