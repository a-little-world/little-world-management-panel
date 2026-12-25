import { apiFetch } from './helpers';

const DEFAULT_LOBBY_NAME = 'default';

export type LobbyFrequency = 'once' | 'weekly' | 'fortnightly' | 'monthly';
export type LobbyMutationScope = 'single' | 'future';

export interface MatchProposal {
  uuid: string;
  u1_uuid: string;
  u1_name: string;
  u1_user_type?: string;
  u2_uuid: string;
  u2_name: string;
  u2_user_type?: string;
  u1_accepted: boolean;
  u2_accepted: boolean;
  u1_status?: string;
  u2_status?: string;
  accepted: boolean;
  rejected: boolean;
  expired?: boolean;
  completed?: boolean;
  in_session: boolean;
  created_at?: string | null;
}

export interface LobbyParticipant {
  user_id: number;
  user_uuid: string;
  user_name: string;
  user_type?: string;
  is_active: boolean;
  first_joined_at: string | null;
  /** When the learner was first shown the "also talk to other learners" opt-in. */
  learner_calls_offered_at: string | null;
  /** When the learner first ticked that opt-in. Kept after a call resets the opt-in itself. */
  learner_calls_opted_in_at: string | null;
  completed_calls: number;
  successful_calls: number;
  unsuccessful_proposals: number;
  accepted_proposals: number;
  longest_call_duration_seconds: number;
  /** Summed time in completed calls where both users were active. */
  total_call_duration_seconds: number;
  profile: {
    first_name: string;
    image_type: string;
    avatar_config: Record<string, unknown>;
    image: string | null;
  };
}

export interface LobbyListItem {
  uuid: string;
  name: string;
  start_time: string;
  end_time: string;
  match_proposal_timeout: number;
  frequency: LobbyFrequency;
  recurrence_group: string | null;
  status: boolean;
  active_users_count: number;
}

export interface LobbyInstanceSnapshot {
  lobby_uuid: string;
  lobby_name: string;
  start_time: string | null;
  end_time: string | null;
  day: string | null;
  date: string | null;
  total_users: number;
  first_time_users: number;
  returning_users: number;
  proposals_total: number;
  proposals_accepted: number;
  proposals_rejected: number;
  proposals_expired: number;
  /** Both accepted, but the call never started: at least one side never reached the LiveKit room. */
  proposals_join_failed: number;
  proposals_pending: number;
  proposals_dangling: number;
  completed_calls: number;
  /** Completed calls that ran at least MIN_SUCCESSFUL_CALL_SECONDS (server-side constant). */
  successful_calls: number;
  users_with_successful_calls: number;
  /** Summed duration of completed calls, counting only LiveKit time where both users were active. */
  total_call_seconds: number;
  learner_count: number;
  volunteer_count: number;
  bucket_mismatch: number;
  /** False while lobby end_time is still in the future — persisted buckets may lag operational counts. */
  proposals_are_final: boolean;
  is_external_session: boolean;
  session_type: string;
  company_name: string | null;
}

type SnapshotProposalBucketFields = Pick<
  LobbyInstanceSnapshot,
  | 'proposals_accepted'
  | 'proposals_rejected'
  | 'proposals_expired'
  | 'proposals_join_failed'
  | 'proposals_pending'
  | 'proposals_dangling'
>;

/** Sum of mutually exclusive proposal buckets (always consistent on screen). */
export function snapshotProposalPartsTotal(
  snapshot: SnapshotProposalBucketFields,
): number {
  return (
    snapshot.proposals_accepted +
    snapshot.proposals_rejected +
    snapshot.proposals_expired +
    snapshot.proposals_join_failed +
    snapshot.proposals_pending +
    snapshot.proposals_dangling
  );
}

/** Use bucket sum when persisted total does not reconcile (bucket_mismatch ≠ 0). */
export function displaySnapshotProposalsTotal(
  snapshot: SnapshotProposalBucketFields & {
    proposals_total: number;
    bucket_mismatch: number;
  },
): number {
  if (snapshot.bucket_mismatch) {
    return snapshotProposalPartsTotal(snapshot);
  }
  return snapshot.proposals_total;
}

export interface LobbyInstanceData {
  snapshot: LobbyInstanceSnapshot | null;
  lobby: {
    name: string;
    uuid: string;
    is_active: boolean;
    start_time: string | null;
    end_time: string | null;
    active_users_count: number;
    total_users_count: number;
    is_external_session?: boolean;
    session_type?: string;
    company_name?: string | null;
  };
  active_users: Array<{
    uuid: string;
    user_uuid: string;
    user_name: string;
    user_type?: string;
    is_active: boolean;
    last_status_checked_at: string | null;
    has_pending_match: boolean;
  }>;
  lobby_participants: LobbyParticipant[];
  match_proposals: {
    pending: MatchProposal[];
    accepted: MatchProposal[];
    rejected: MatchProposal[];
    expired: MatchProposal[];
    join_failed: MatchProposal[];
    dangling: MatchProposal[];
  };
  proposal_statistics: LobbyProposalStatistics;
}

/** Outcome buckets that carry a learner-learner / learner-volunteer split. */
export type ProposalOutcomeBucket =
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'join_failed';

export interface LobbyProposalStatistics {
  total_matches: number;
  pending_count: number;
  accepted_count: number;
  rejected_count: number;
  expired_count: number;
  join_failed_count: number;
  dangling_count: number;
  accepted_learner_learner_count: number;
  accepted_learner_volunteer_count: number;
  accepted_other_count: number;
  rejected_learner_learner_count: number;
  rejected_learner_volunteer_count: number;
  rejected_other_count: number;
  expired_learner_learner_count: number;
  expired_learner_volunteer_count: number;
  expired_other_count: number;
  join_failed_learner_learner_count: number;
  join_failed_learner_volunteer_count: number;
  join_failed_other_count: number;
}

export interface TasksData {
  tasks: Array<{
    task_id: string;
    task_name: string;
    status: string;
    date_created: string | null;
    date_done: string | null;
    result: string | null;
    traceback: string | null;
    worker: string | null;
  }>;
  statistics: {
    total: number;
    success: number;
    failure: number;
    pending: number;
  };
  task_statistics: Record<
    string,
    {
      total: number;
      success: number;
      failure: number;
      pending: number;
    }
  >;
}

export interface PaginatedLobbyAnalytics {
  count: number;
  page: number;
  next: string | null;
  previous: string | null;
  results: LobbyInstanceSnapshot[];
  page_size: number;
  pages_total: number;
  next_page: number | null;
  previous_page: number | null;
  last_page: number;
  first_page: number;
  items_total: number;
  results_total: number;
}

/** Aggregates over the whole date range, not per session. Computed server-side. */
export interface LobbyRangeTotals {
  lobby_count: number;
  total_participants: number;
  unique_participants: number;
  completed_calls: number;
  /** Completed calls that actually ran long enough to count as a conversation. */
  successful_calls: number;
  total_call_duration_seconds: number;
  median_call_duration_seconds: number | null;
  rejected_proposals: number;
  rejected_learner_learner: number;
  rejected_learner_volunteer: number;
  rejected_other: number;
}

export interface LobbyTrendsResponse {
  count: number;
  results: LobbyInstanceSnapshot[];
  totals: LobbyRangeTotals;
}

export const RANDOM_CALL_LOBBY_ANALYTICS_ENDPOINT =
  '/api/random_calls/analytics/lobbies';

export const RANDOM_CALL_LOBBY_TRENDS_ENDPOINT =
  '/api/random_calls/analytics/lobbies/trends';

export const RANDOM_CALL_LOBBY_HISTORY_ENDPOINT =
  '/api/random_calls/analytics/history';

export interface LobbyHistoryItem {
  uuid: string;
  name: string;
  start_time: string | null;
  end_time: string | null;
  is_external_session: boolean;
  session_type: string;
  company_name: string | null;
}

export interface PaginatedLobbyHistory {
  count: number;
  page: number;
  next: string | null;
  previous: string | null;
  results: LobbyHistoryItem[];
  page_size: number;
  pages_total: number;
  next_page: number | null;
  previous_page: number | null;
  last_page: number;
  first_page: number;
  items_total: number;
  results_total: number;
}

export const getLobbyInstanceEndpoint = (
  lobbyName = DEFAULT_LOBBY_NAME,
  lobbyUuid?: string,
) => {
  const base = `/api/random_calls/analytics/lobby/${encodeURIComponent(lobbyName)}/instance`;
  if (!lobbyUuid) return base;
  return `${base}?lobby_uuid=${encodeURIComponent(lobbyUuid)}`;
};

export const getUpcomingLobbiesEndpoint = (lobbyName = DEFAULT_LOBBY_NAME) =>
  `/api/random_calls/upcoming?name=${encodeURIComponent(lobbyName)}`;

export const fetchLobbyAnalytics = (queryString: string) =>
  apiFetch<PaginatedLobbyAnalytics>(
    `${RANDOM_CALL_LOBBY_ANALYTICS_ENDPOINT}?${queryString}`,
    { method: 'GET' },
  );

export const fetchLobbyTrends = (queryString: string) =>
  apiFetch<LobbyTrendsResponse>(
    `${RANDOM_CALL_LOBBY_TRENDS_ENDPOINT}?${queryString}`,
    { method: 'GET' },
  );

export const getLobbyInstance = async ({
  lobbyName = DEFAULT_LOBBY_NAME,
  lobbyUuid,
  onError,
  onSuccess,
}: {
  lobbyName?: string;
  lobbyUuid?: string;
  onError: (error: unknown) => void;
  onSuccess: (result: LobbyInstanceData) => void;
}) => {
  try {
    const result = await apiFetch<LobbyInstanceData>(
      getLobbyInstanceEndpoint(lobbyName, lobbyUuid),
      { method: 'GET' },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const getAllLobbies = async ({
  onError,
  onSuccess,
}: {
  onError: (error: unknown) => void;
  onSuccess: (result: LobbyListItem[]) => void;
}) => {
  try {
    const result = await apiFetch<LobbyListItem[]>('/api/random_calls/', {
      method: 'GET',
    });
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const getLobbyByUuid = async ({
  lobbyUuid,
  onError,
  onSuccess,
}: {
  lobbyUuid: string;
  onError: (error: unknown) => void;
  onSuccess: (result: LobbyInstanceData) => void;
}) => {
  try {
    const lobby = await apiFetch<LobbyListItem>(
      `/api/random_calls/lobby/${lobbyUuid}/`,
      { method: 'GET' },
    );
    const result = await apiFetch<LobbyInstanceData>(
      getLobbyInstanceEndpoint(lobby.name, lobbyUuid),
      { method: 'GET' },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const getLobbyTasks = async ({
  lobbyName,
  lobbyUuid,
  onError,
  onSuccess,
}: {
  lobbyName: string;
  lobbyUuid?: string;
  onError: (error: unknown) => void;
  onSuccess: (result: TasksData) => void;
}) => {
  try {
    const query = lobbyUuid
      ? `?lobby_uuid=${encodeURIComponent(lobbyUuid)}`
      : '';
    const result = await apiFetch<TasksData>(
      `/api/random_calls/lobby/${lobbyName}/management/tasks${query}`,
      { method: 'GET' },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const resetLobby = async ({
  lobbyName = DEFAULT_LOBBY_NAME,
  onError,
  onSuccess,
}: {
  lobbyName?: string;
  onError: (error: unknown) => void;
  onSuccess: (result: { success: boolean; message: string }) => void;
}) => {
  try {
    const result = await apiFetch<{ success: boolean; message: string }>(
      `/api/random_calls/lobby/${encodeURIComponent(lobbyName)}/management/reset`,
      { method: 'POST' },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const createLobby = async ({
  lobbyName = DEFAULT_LOBBY_NAME,
  startTime,
  endTime,
  matchProposalTimeout = 60,
  frequency = 'once',
  onError,
  onSuccess,
}: {
  lobbyName?: string;
  startTime: string;
  endTime: string;
  matchProposalTimeout?: number;
  frequency?: LobbyFrequency;
  onError: (error: unknown) => void;
  onSuccess: (result: {
    success: boolean;
    message: string;
    lobby: LobbyListItem;
  }) => void;
}) => {
  try {
    const result = await apiFetch<{
      success: boolean;
      message: string;
      lobby: LobbyListItem;
    }>(`/api/random_calls/lobby/${lobbyName}/management/create`, {
      method: 'POST',
      body: {
        start_time: startTime,
        end_time: endTime,
        match_proposal_timeout: matchProposalTimeout,
        frequency,
      },
    });
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const updateLobby = async ({
  lobbyUuid,
  startTime,
  endTime,
  matchProposalTimeout,
  frequency,
  scope = 'single',
}: {
  lobbyUuid: string;
  startTime: string;
  endTime: string;
  matchProposalTimeout: number;
  frequency: LobbyFrequency;
  scope?: LobbyMutationScope;
}) =>
  apiFetch<{ success: boolean; message: string; lobby: LobbyListItem }>(
    `/api/random_calls/lobby/${lobbyUuid}/management?scope=${scope}`,
    {
      method: 'PATCH',
      body: {
        start_time: startTime,
        end_time: endTime,
        match_proposal_timeout: matchProposalTimeout,
        frequency,
      },
    },
  );

export const deleteLobby = async (
  lobbyUuid: string,
  scope: LobbyMutationScope = 'single',
) =>
  apiFetch<{ success: boolean; deleted_count: number }>(
    `/api/random_calls/lobby/${lobbyUuid}/management?scope=${scope}`,
    {
      method: 'DELETE',
    },
  );

export const endLobby = async ({
  lobbyName = DEFAULT_LOBBY_NAME,
  onError,
  onSuccess,
}: {
  lobbyName?: string;
  onError: (error: unknown) => void;
  onSuccess: (result: { success: boolean; message: string }) => void;
}) => {
  try {
    const result = await apiFetch<{ success: boolean; message: string }>(
      `/api/random_calls/lobby/${encodeURIComponent(lobbyName)}/management/end`,
      { method: 'POST' },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const clearUserRandomCallProposals = async ({
  userUuid,
  lobbyName = DEFAULT_LOBBY_NAME,
  onError,
  onSuccess,
}: {
  userUuid: string;
  lobbyName?: string;
  onError: (error: unknown) => void;
  onSuccess: (result: {
    success: boolean;
    message: string;
    updated_count: number;
    user_uuid: string;
  }) => void;
}) => {
  try {
    const result = await apiFetch<{
      success: boolean;
      message: string;
      updated_count: number;
      user_uuid: string;
    }>(
      `/api/random_calls/lobby/${encodeURIComponent(lobbyName)}/management/clear-user-proposals`,
      {
        method: 'POST',
        body: { user_uuid: userUuid },
      },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};

export const clearDanglingRandomCallMatches = async ({
  lobbyName = DEFAULT_LOBBY_NAME,
  onError,
  onSuccess,
}: {
  lobbyName?: string;
  onError: (error: unknown) => void;
  onSuccess: (result: {
    success: boolean;
    message: string;
    updated_count: number;
  }) => void;
}) => {
  try {
    const result = await apiFetch<{
      success: boolean;
      message: string;
      updated_count: number;
    }>(
      `/api/random_calls/lobby/${encodeURIComponent(lobbyName)}/management/clear-dangling-proposals`,
      { method: 'POST' },
    );
    onSuccess(result);
  } catch (error) {
    onError(error);
  }
};
