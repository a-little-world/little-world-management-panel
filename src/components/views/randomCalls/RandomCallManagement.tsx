import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardSizes,
  Loading,
  LoadingSizes,
  Tag,
  TagAppearance,
  TagSizes,
  Text,
  Toast,
} from '@a-little-world/little-world-design-system';
import { isEmpty } from 'lodash';
import React, { useState } from 'react';
import useSWR, { mutate } from 'swr';

import {
  clearDanglingRandomCallMatches,
  clearUserRandomCallProposals,
  displaySnapshotProposalsTotal,
  endLobby,
  getLobbyInstanceEndpoint,
  getUpcomingLobbiesEndpoint,
  LobbyInstanceSnapshot,
  LobbyParticipant,
  LobbyProposalStatistics,
  MatchProposal,
  resetLobby,
} from '../../../api/randomCalls';
import {
  formatDate,
  formatDurationSeconds,
  formatEventTime,
} from '../../../helpers/date';
import {
  AudienceSegment,
  formatSuccessfulCallUserPct,
  participantKindLabel,
  proposalPairBreakdown,
  usersWithoutSuccessfulCall,
} from '../../../helpers/randomCallStats';
import { dataFetcher } from '../../../store';
import Modal from '../../atoms/Modal';
import { PageContainer } from '../../atoms/PageLayout';
import Stat, { StatCards } from '../../atoms/stats/Stat';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../../atoms/Table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../atoms/Tabs';
import LobbyParticipantsTable from '../../blocks/randomCalls/LobbyParticipantsTable';
import MatchProposalsTable from '../../blocks/randomCalls/MatchProposalsTable';
import {
  CollapsibleContent,
  Description,
  Header,
  ProvisionalBucketStats,
  ScheduleDate,
  ScheduleItem,
  ScheduleItemInfo,
  ScheduleStatus,
  ScheduleTime,
  Section,
  SectionHeaderRow,
  SectionTitle,
  SectionTitleClickable,
  SectionTitleFlush,
  TaskDetailLabel,
  TaskDetailRow,
  TaskDetailSection,
  TitleWithFlex as Title,
} from './RandomCalls.styles';

interface LobbyData {
  snapshot: LobbyInstanceSnapshot | null;
  lobby: {
    name: string;
    uuid: string;
    is_active: boolean;
    start_time: string | null;
    end_time: string | null;
    active_users_count: number;
    total_users_count: number;
    company_name?: string | null;
  };
  active_users: Array<{
    uuid: string;
    user_uuid: string;
    user_name: string;
    user_type: string;
    is_active: boolean;
    last_status_checked_at: string | null;
    has_pending_match: boolean;
  }>;
  match_proposals: {
    pending: MatchProposal[];
    accepted: MatchProposal[];
    rejected: MatchProposal[];
    expired: MatchProposal[];
    join_failed: MatchProposal[];
    dangling: MatchProposal[];
  };
  lobby_participants: LobbyParticipant[];
  // Shared with the API module so a new field cannot be added there and missed here.
  proposal_statistics: LobbyProposalStatistics;
  schedule: Array<{
    uuid: string;
    name: string;
    start_time: string;
    end_time: string;
    status: boolean;
    active_users_count: number;
  }>;
}

interface TaskData {
  task_id: string;
  task_name: string;
  status: string;
  date_created: string | null;
  date_done: string | null;
  result: string | null;
  traceback: string | null;
  worker: string | null;
}

interface TasksData {
  tasks: TaskData[];
  statistics: {
    total: number;
    success: number;
    failure: number;
    pending: number;
  };
  task_statistics: {
    [taskName: string]: {
      total: number;
      success: number;
      failure: number;
      pending: number;
    };
  };
}

function formatTimeAgo(dateString: string | null): string {
  if (!dateString) return 'Never';

  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function ActiveUsersTable({
  users,
  onClearProposals,
  segment = 'standard',
}: {
  users: LobbyData['active_users'];
  onClearProposals: (userUuid: string) => Promise<number>;
  segment?: AudienceSegment;
}) {
  const [loadingUserIds, setLoadingUserIds] = useState<Record<string, boolean>>(
    {},
  );

  const handleClearProposals = async (userUuid: string) => {
    setLoadingUserIds(prev => ({ ...prev, [userUuid]: true }));
    try {
      await onClearProposals(userUuid);
    } finally {
      setLoadingUserIds(prev => ({ ...prev, [userUuid]: false }));
    }
  };

  if (isEmpty(users)) {
    return (
      <Text className="p-4 w-full" center>
        No active users in lobby.
      </Text>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>User UUID</TableHead>
          <TableHead>Name</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Last Check-in</TableHead>
          <TableHead>Pending Match</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.map(user => (
          <TableRow key={user.uuid}>
            <TableCell>{user.user_uuid}</TableCell>
            <TableCell>{user.user_name}</TableCell>
            <TableCell>
              {participantKindLabel(user.user_type, segment)}
            </TableCell>
            <TableCell>
              <Tag
                appearance={
                  user.is_active ? TagAppearance.success : TagAppearance.error
                }
                size={TagSizes.small}
              >
                {user.is_active ? 'Active' : 'Inactive'}
              </Tag>
            </TableCell>
            <TableCell>{formatTimeAgo(user.last_status_checked_at)}</TableCell>
            <TableCell>
              {user.has_pending_match ? (
                <Tag appearance={TagAppearance.success} size={TagSizes.small}>
                  Yes
                </Tag>
              ) : (
                <Tag appearance={TagAppearance.error} size={TagSizes.small}>
                  No
                </Tag>
              )}
            </TableCell>
            <TableCell>
              <Button
                appearance={ButtonAppearance.Secondary}
                size={ButtonSizes.Small}
                onClick={() => handleClearProposals(user.user_uuid)}
                loading={loadingUserIds[user.user_uuid]}
                disabled={loadingUserIds[user.user_uuid]}
              >
                Clear Proposals
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function TasksTable({ tasks }: { tasks: TaskData[] }) {
  const [expandedTasks, setExpandedTasks] = useState<Set<string>>(new Set());

  if (isEmpty(tasks)) {
    return (
      <Text className="p-4 w-full" center>
        No tasks found.
      </Text>
    );
  }

  const getStatusTag = (status: string) => {
    let appearance = TagAppearance.error;
    if (status === 'SUCCESS') appearance = TagAppearance.success;
    // For PENDING and other statuses, use error appearance

    return (
      <Tag appearance={appearance} size={TagSizes.small}>
        {status}
      </Tag>
    );
  };

  const formatTaskName = (taskName: string) => {
    // Extract just the function name from the full task path
    const parts = taskName.split('.');
    return parts[parts.length - 1] || taskName;
  };

  const toggleTask = (taskId: string) => {
    setExpandedTasks(prev => {
      const newSet = new Set(prev);
      if (newSet.has(taskId)) {
        newSet.delete(taskId);
      } else {
        newSet.add(taskId);
      }
      return newSet;
    });
  };

  const formatJsonResult = (result: string | null) => {
    if (!result) return 'No result';
    try {
      const parsed = JSON.parse(result);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return result;
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead style={{ width: '30px' }}></TableHead>
          <TableHead>Task Name</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Created</TableHead>
          <TableHead>Completed</TableHead>
          <TableHead>Worker</TableHead>
          <TableHead>Task ID</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {tasks.map(task => {
          const isExpanded = expandedTasks.has(task.task_id);
          return (
            <React.Fragment key={task.task_id}>
              <TableRow
                style={{ cursor: 'pointer' }}
                onClick={() => toggleTask(task.task_id)}
              >
                <TableCell>{isExpanded ? '▼' : '▶'}</TableCell>
                <TableCell>{formatTaskName(task.task_name)}</TableCell>
                <TableCell>{getStatusTag(task.status)}</TableCell>
                <TableCell>{formatTimeAgo(task.date_created)}</TableCell>
                <TableCell>
                  {task.date_done ? formatTimeAgo(task.date_done) : '-'}
                </TableCell>
                <TableCell>{task.worker || '-'}</TableCell>
                <TableCell
                  style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                >
                  {task.task_id.substring(0, 8)}...
                </TableCell>
              </TableRow>
              {isExpanded && (
                <TableRow>
                  <TableCell colSpan={7} style={{ padding: 0 }}>
                    <TaskDetailRow>
                      <TaskDetailSection>
                        <TaskDetailLabel>Full Task ID:</TaskDetailLabel>
                        <div>{task.task_id}</div>
                      </TaskDetailSection>
                      <TaskDetailSection>
                        <TaskDetailLabel>Full Task Name:</TaskDetailLabel>
                        <div>{task.task_name}</div>
                      </TaskDetailSection>
                      {task.result && (
                        <TaskDetailSection>
                          <TaskDetailLabel>Result:</TaskDetailLabel>
                          <div>{formatJsonResult(task.result)}</div>
                        </TaskDetailSection>
                      )}
                      {task.traceback && (
                        <TaskDetailSection>
                          <TaskDetailLabel>Traceback:</TaskDetailLabel>
                          <div style={{ color: 'red' }}>{task.traceback}</div>
                        </TaskDetailSection>
                      )}
                      {task.date_created && (
                        <TaskDetailSection>
                          <TaskDetailLabel>Created At:</TaskDetailLabel>
                          <div>
                            {new Date(task.date_created).toLocaleString()}
                          </div>
                        </TaskDetailSection>
                      )}
                      {task.date_done && (
                        <TaskDetailSection>
                          <TaskDetailLabel>Completed At:</TaskDetailLabel>
                          <div>{new Date(task.date_done).toLocaleString()}</div>
                        </TaskDetailSection>
                      )}
                    </TaskDetailRow>
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}

function DanglingMatchesTable({
  matches,
  segment = 'standard',
}: {
  matches: MatchProposal[];
  segment?: AudienceSegment;
}) {
  return (
    <MatchProposalsTable
      matches={matches}
      emptyMessage="No dangling match proposals."
      segment={segment}
    />
  );
}

const isDevelopmentOrStaging = () => {
  if (typeof window === 'undefined') return false;
  const hostname = window.location.hostname;
  // Check if localhost, staging, or development environment
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.includes('staging') ||
    hostname.includes('dev') ||
    hostname.includes('local')
  );
};

function RandomCallManagement({
  lobbyName = 'default',
  lobbyUuid,
  segment = 'standard',
  allowReset = true,
}: {
  lobbyName?: string;
  lobbyUuid?: string;
  segment?: AudienceSegment;
  allowReset?: boolean;
} = {}) {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [tasksSectionOpen, setTasksSectionOpen] = useState(true);
  const [isEndingLobby, setIsEndingLobby] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [isClearingDangling, setIsClearingDangling] = useState(false);
  const [clearMatchesToast, setClearMatchesToast] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const showResetButton = allowReset && isDevelopmentOrStaging();
  const instanceEndpoint = getLobbyInstanceEndpoint(lobbyName, lobbyUuid);
  const tasksEndpoint = lobbyUuid
    ? `/api/random_calls/lobby/${encodeURIComponent(lobbyName)}/management/tasks?lobby_uuid=${encodeURIComponent(lobbyUuid)}`
    : `/api/random_calls/lobby/${encodeURIComponent(lobbyName)}/management/tasks`;

  const shouldPoll = autoRefresh;

  const { data, error, isValidating } = useSWR<LobbyData>(
    instanceEndpoint,
    dataFetcher,
    {
      refreshInterval: shouldPoll ? 3000 : 0,
      revalidateOnFocus: true,
      revalidateOnMount: true,
    },
  );

  const {
    data: tasksData,
    error: tasksError,
    isValidating: tasksValidating,
  } = useSWR<TasksData>(tasksEndpoint, dataFetcher, {
    refreshInterval: shouldPoll ? 5000 : 0,
    revalidateOnFocus: true,
    revalidateOnMount: true,
  });

  // When current lobby is not active, fetch next upcoming lobby for display
  const { data: upcomingLobbies } = useSWR<
    Array<{
      uuid: string;
      name: string;
      start_time: string;
      end_time: string;
      status: boolean;
      active_users_count: number;
    }>
  >(
    data && !data.lobby.is_active
      ? getUpcomingLobbiesEndpoint(lobbyName)
      : null,
    dataFetcher,
    { revalidateOnFocus: true, revalidateOnMount: true },
  );
  const nextUpcomingLobby = upcomingLobbies?.[0] ?? null;

  const handleResetLobby = async () => {
    setIsResetting(true);
    resetLobby({
      lobbyName,
      onSuccess: () => {
        // Refresh the data
        mutate(instanceEndpoint);
        setShowResetConfirm(false);
        setIsResetting(false);
      },
      onError: (error: any) => {
        console.error('Error resetting lobby:', error);
        const errorMessage =
          error?.message ||
          error?.data?.message ||
          'Failed to reset lobby. Please try again.';
        alert(errorMessage);
        setIsResetting(false);
      },
    });
  };

  const handleEndLobby = async () => {
    setIsEndingLobby(true);
    endLobby({
      lobbyName,
      onSuccess: () => {
        mutate(instanceEndpoint);
        mutate(getUpcomingLobbiesEndpoint(lobbyName));
        setShowEndConfirm(false);
        alert('Lobby ended successfully!');
        setIsEndingLobby(false);
      },
      onError: (error: any) => {
        console.error('Error ending lobby:', error);
        const errorMessage =
          error?.message ||
          error?.data?.message ||
          'Failed to end lobby. Please try again.';
        alert(errorMessage);
        setIsEndingLobby(false);
      },
    });
  };

  const handleClearProposals = async (userUuid: string) => {
    return new Promise<number>((resolve, reject) => {
      clearUserRandomCallProposals({
        userUuid,
        lobbyName,
        onSuccess: result => {
          mutate(instanceEndpoint);
          setClearMatchesToast({
            id: Date.now(),
            title:
              result.updated_count === 0
                ? 'No pending random call matches were cleared.'
                : `Cleared ${result.updated_count} pending random call match${result.updated_count === 1 ? '' : 'es'}.`,
          });
          resolve(result.updated_count);
        },
        onError: (error: any) => {
          console.error('Error clearing proposals:', error);
          const errorMessage =
            error?.message ||
            error?.data?.message ||
            'Failed to clear proposals. Please try again.';
          alert(errorMessage);
          reject(error);
        },
      });
    });
  };

  const handleClearAllDangling = () => {
    setIsClearingDangling(true);
    clearDanglingRandomCallMatches({
      lobbyName,
      onSuccess: result => {
        mutate(instanceEndpoint);
        setClearMatchesToast({
          id: Date.now(),
          title:
            result.updated_count === 0
              ? 'No dangling match proposals to clear.'
              : `Cleared ${result.updated_count} dangling match proposal${result.updated_count === 1 ? '' : 's'}.`,
        });
        setIsClearingDangling(false);
      },
      onError: (error: any) => {
        console.error('Error clearing dangling matches:', error);
        const errorMessage =
          error?.message ||
          error?.data?.message ||
          'Failed to clear dangling matches. Please try again.';
        alert(errorMessage);
        setIsClearingDangling(false);
      },
    });
  };

  if (error) {
    return (
      <PageContainer>
        <Text>Error loading lobby data: {error.message}</Text>
      </PageContainer>
    );
  }

  if (!data) {
    return (
      <PageContainer>
        <Text>Loading lobby data...</Text>
      </PageContainer>
    );
  }

  const {
    lobby,
    active_users,
    match_proposals,
    lobby_participants,
    proposal_statistics,
    snapshot,
  } = data;
  const danglingMatches = match_proposals.dangling ?? [];
  const danglingCount = proposal_statistics.dangling_count ?? 0;
  const proposalsAreFinal = snapshot?.proposals_are_final ?? !lobby.is_active;

  const lobbyPeriodLabel =
    lobby.start_time && lobby.end_time
      ? `${formatDate(new Date(lobby.start_time), 'EEEE, d MMMM yyyy', 'de')} · ${formatEventTime(new Date(lobby.start_time), new Date(lobby.end_time))}`
      : null;

  return (
    <>
      <PageContainer>
        <Header>
          <Title>
            {segment === 'external' ? 'Current session' : 'Current Lobby'}
            {lobby.company_name ? ` · ${lobby.company_name}` : ''}
            <Tag
              appearance={
                lobby.is_active ? TagAppearance.success : TagAppearance.error
              }
            >
              {lobby.is_active ? 'Active' : 'Expired'}
            </Tag>
          </Title>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <label>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={e => setAutoRefresh(e.target.checked)}
              />{' '}
              Auto-refresh (3s)
            </label>

            <Button
              appearance={ButtonAppearance.Secondary}
              color="red"
              size={ButtonSizes.Small}
              onClick={() => setShowEndConfirm(true)}
              disabled={!lobby.is_active || isEndingLobby}
            >
              End Lobby
            </Button>
            {showResetButton && (
              <Button
                appearance={ButtonAppearance.Primary}
                backgroundColor="red"
                size={ButtonSizes.Small}
                onClick={() => setShowResetConfirm(true)}
                disabled={!lobby.is_active}
              >
                Reset Lobby
              </Button>
            )}
          </div>
        </Header>

        {/* Reset Confirmation Modal */}
        <Modal
          label="Reset Random Call Lobby"
          open={showResetConfirm}
          onClose={() => setShowResetConfirm(false)}
        >
          <Card width={CardSizes.Medium}>
            <CardHeader>Reset Random Call Lobby</CardHeader>
            <CardContent>
              <Text>
                Are you sure you want to reset the &quot;{lobbyName}&quot;
                lobby? This will:
              </Text>
              <ul
                style={{
                  marginTop: '1rem',
                  marginBottom: '1rem',
                  paddingLeft: '1.5rem',
                }}
              >
                <li>Delete all lobby users</li>
                <li>Delete all match proposals</li>
                <li>Recreate the lobby with current time</li>
              </ul>
              <Text bold>This action cannot be undone.</Text>
              <CardFooter align="space-between">
                <Button
                  appearance={ButtonAppearance.Secondary}
                  size={ButtonSizes.Medium}
                  onClick={() => setShowResetConfirm(false)}
                  disabled={isResetting}
                >
                  Cancel
                </Button>
                <Button
                  backgroundColor="red"
                  appearance={ButtonAppearance.Primary}
                  size={ButtonSizes.Medium}
                  onClick={handleResetLobby}
                  disabled={isResetting}
                >
                  {isResetting ? 'Resetting...' : 'Reset Lobby'}
                </Button>
              </CardFooter>
            </CardContent>
          </Card>
        </Modal>

        {/* End Lobby Confirmation Modal */}
        <Modal
          label="End Random Call Lobby"
          open={showEndConfirm}
          onClose={() => setShowEndConfirm(false)}
        >
          <Card width={CardSizes.Medium}>
            <CardHeader>End Random Call Lobby</CardHeader>
            <CardContent>
              <Text>
                Are you sure you want to end the &quot;{lobbyName}&quot;{' '}
                {segment === 'external' ? 'session' : 'lobby'}? This will:
              </Text>
              <ul
                style={{
                  marginTop: '1rem',
                  marginBottom: '1rem',
                  paddingLeft: '1.5rem',
                }}
              >
                <li>Set the lobby end time to the current time</li>
                <li>Mark the lobby as inactive</li>
                <li>Prevent new users from joining the lobby</li>
                <li>Allow existing users to continue their current sessions</li>
              </ul>
              <Text bold>This action cannot be undone.</Text>
              <CardFooter align="space-between">
                <Button
                  appearance={ButtonAppearance.Secondary}
                  size={ButtonSizes.Medium}
                  onClick={() => setShowEndConfirm(false)}
                  disabled={isEndingLobby}
                >
                  Cancel
                </Button>
                <Button
                  backgroundColor="red"
                  appearance={ButtonAppearance.Primary}
                  size={ButtonSizes.Medium}
                  onClick={handleEndLobby}
                  disabled={isEndingLobby}
                >
                  {isEndingLobby ? 'Ending...' : 'End Lobby'}
                </Button>
              </CardFooter>
            </CardContent>
          </Card>
        </Modal>

        {/* Next upcoming lobby (only when current lobby is not active) */}
        {!lobby.is_active && nextUpcomingLobby && (
          <Section>
            <SectionTitle>
              {segment === 'external'
                ? 'Next upcoming session'
                : 'Next upcoming lobby'}
            </SectionTitle>
            <ScheduleItem>
              <ScheduleItemInfo>
                <ScheduleDate>
                  {formatDate(
                    new Date(nextUpcomingLobby.start_time),
                    'EEEE, d MMMM yyyy',
                    'de',
                  )}
                </ScheduleDate>
                <ScheduleTime>
                  {formatEventTime(
                    new Date(nextUpcomingLobby.start_time),
                    new Date(nextUpcomingLobby.end_time),
                  )}
                </ScheduleTime>
              </ScheduleItemInfo>
              <ScheduleStatus>
                <Tag
                  appearance={
                    nextUpcomingLobby.status
                      ? TagAppearance.success
                      : TagAppearance.outline
                  }
                  size={TagSizes.small}
                >
                  {nextUpcomingLobby.status ? 'Active' : 'Upcoming'}
                </Tag>
                <Text>{nextUpcomingLobby.active_users_count} users</Text>
              </ScheduleStatus>
            </ScheduleItem>
          </Section>
        )}

        {/* Lobby Status */}
        <Section>
          <SectionTitle>{lobbyPeriodLabel}</SectionTitle>
          <StatCards>
            <Stat label="Active Users" stat={lobby.active_users_count} />
            <Stat
              label="Total Users"
              stat={lobby.total_users_count}
              breakdown={
                snapshot
                  ? [
                      {
                        label: 'First time',
                        value: snapshot.first_time_users,
                      },
                      {
                        label: 'Returning',
                        value: snapshot.returning_users,
                      },
                    ]
                  : undefined
              }
            />
            {segment === 'external' && snapshot && (
              <Stat
                label="Participants"
                stat={snapshot.learner_count + snapshot.volunteer_count}
                breakdown={[
                  { label: 'Learners', value: snapshot.learner_count },
                  {
                    label: 'External participants',
                    value: snapshot.volunteer_count,
                  },
                ]}
              />
            )}
            <Stat
              label="Accepted Proposals"
              stat={
                proposalsAreFinal && snapshot
                  ? displaySnapshotProposalsTotal(snapshot)
                  : proposal_statistics.total_matches
              }
            />
            {snapshot && (
              <Stat label="Completed Calls" stat={snapshot.completed_calls} />
            )}
            {snapshot && (
              <Stat
                label="Total Call Time"
                stat={formatDurationSeconds(snapshot.total_call_seconds, {
                  includeSeconds: false,
                })}
              />
            )}
            {snapshot && (
              <Stat
                label="Users with successful call"
                stat={formatSuccessfulCallUserPct(snapshot)}
                breakdown={[
                  {
                    label: 'With call',
                    value: snapshot.users_with_successful_calls,
                  },
                  {
                    label: 'Without call',
                    value: usersWithoutSuccessfulCall(snapshot),
                  },
                ]}
              />
            )}
          </StatCards>
        </Section>

        {/* Proposal Statistics */}
        <Section>
          <SectionTitle>Proposal Statistics</SectionTitle>
          {!proposalsAreFinal && (
            <Description>
              Operational counts — persisted bucket totals finalize when the
              lobby ends.
            </Description>
          )}
          <ProvisionalBucketStats $provisional={!proposalsAreFinal}>
            <StatCards>
              <Stat
                label="Pending Proposals"
                stat={proposal_statistics.pending_count}
              />
              <Stat
                label="Accepted Proposals"
                stat={proposal_statistics.accepted_count}
                breakdown={proposalPairBreakdown(
                  proposal_statistics,
                  'accepted',
                  segment,
                )}
              />
              <Stat
                label="Rejected Proposals"
                stat={proposal_statistics.rejected_count}
                breakdown={proposalPairBreakdown(
                  proposal_statistics,
                  'rejected',
                  segment,
                )}
              />
              <Stat
                label="Expired Proposals"
                stat={proposal_statistics.expired_count}
                breakdown={proposalPairBreakdown(
                  proposal_statistics,
                  'expired',
                  segment,
                )}
              />
              <Stat
                label="Failed to Join Call"
                stat={proposal_statistics.join_failed_count}
                breakdown={proposalPairBreakdown(
                  proposal_statistics,
                  'join_failed',
                  segment,
                )}
              />
              <Stat label="Dangling proposals" stat={danglingCount} />
            </StatCards>
          </ProvisionalBucketStats>
        </Section>

        {/* Active Users */}
        <Section>
          <SectionTitle>Active Users</SectionTitle>
          <ActiveUsersTable
            users={active_users}
            onClearProposals={handleClearProposals}
            segment={segment}
          />
        </Section>

        {/* Dangling proposals */}
        <Section>
          <SectionHeaderRow>
            <SectionTitleFlush>Dangling Proposals</SectionTitleFlush>
            <Button
              appearance={ButtonAppearance.Secondary}
              color="red"
              size={ButtonSizes.Small}
              onClick={handleClearAllDangling}
              disabled={danglingCount === 0 || isClearingDangling}
            >
              {isClearingDangling ? 'Clearing…' : 'Clear all dangling'}
            </Button>
          </SectionHeaderRow>
          <DanglingMatchesTable matches={danglingMatches} segment={segment} />
        </Section>

        {/* Proposals */}
        <Section>
          <SectionTitle>Proposals</SectionTitle>
          <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="pending">
                Pending ({proposal_statistics.pending_count})
              </TabsTrigger>
              <TabsTrigger value="accepted">
                Accepted ({proposal_statistics.accepted_count})
              </TabsTrigger>
              <TabsTrigger value="rejected">
                Rejected ({proposal_statistics.rejected_count})
              </TabsTrigger>
              <TabsTrigger value="expired">
                Expired ({proposal_statistics.expired_count})
              </TabsTrigger>
              <TabsTrigger value="join_failed">
                Failed to Join ({proposal_statistics.join_failed_count})
              </TabsTrigger>
            </TabsList>
            <TabsContent value="pending">
              <MatchProposalsTable
                matches={match_proposals.pending}
                segment={segment}
              />
            </TabsContent>
            <TabsContent value="accepted">
              <MatchProposalsTable
                matches={match_proposals.accepted}
                showCompletedColumn
                segment={segment}
              />
            </TabsContent>
            <TabsContent value="rejected">
              <MatchProposalsTable
                matches={match_proposals.rejected}
                segment={segment}
              />
            </TabsContent>
            <TabsContent value="expired">
              <MatchProposalsTable
                matches={match_proposals.expired}
                segment={segment}
              />
            </TabsContent>
            <TabsContent value="join_failed">
              <MatchProposalsTable
                matches={match_proposals.join_failed ?? []}
                segment={segment}
                emptyMessage="No failed joins."
              />
            </TabsContent>
          </Tabs>
        </Section>

        <Section>
          <SectionTitle>Lobby Participants</SectionTitle>
          <LobbyParticipantsTable
            participants={lobby_participants ?? []}
            segment={segment}
          />
        </Section>

        {/* Celery Tasks */}
        <Section>
          <SectionTitleClickable
            onClick={() => setTasksSectionOpen(!tasksSectionOpen)}
          >
            {tasksSectionOpen ? '▼' : '▶'} Celery Tasks
            {tasksValidating && <Loading size={LoadingSizes.Small} inline />}
          </SectionTitleClickable>
          <CollapsibleContent $isOpen={tasksSectionOpen}>
            {tasksError ? (
              <Text>Error loading tasks: {tasksError.message}</Text>
            ) : tasksData ? (
              <>
                <StatCards>
                  <Stat label="Total Tasks" stat={tasksData.statistics.total} />
                  <Stat
                    label="Successful"
                    stat={
                      <Tag
                        appearance={TagAppearance.success}
                        size={TagSizes.small}
                      >
                        {tasksData.statistics.success}
                      </Tag>
                    }
                  />
                  <Stat
                    label="Failed"
                    stat={
                      <Tag
                        appearance={TagAppearance.error}
                        size={TagSizes.small}
                      >
                        {tasksData.statistics.failure}
                      </Tag>
                    }
                  />
                  <Stat
                    label="Pending"
                    stat={
                      <Tag
                        appearance={TagAppearance.error}
                        size={TagSizes.small}
                      >
                        {tasksData.statistics.pending}
                      </Tag>
                    }
                  />
                </StatCards>
                <div style={{ marginTop: '1.5rem' }}>
                  <TasksTable tasks={tasksData.tasks} />
                </div>
              </>
            ) : (
              <Text>Loading tasks...</Text>
            )}
          </CollapsibleContent>
        </Section>
      </PageContainer>
      {clearMatchesToast && (
        <Toast
          key={clearMatchesToast.id}
          headline="Success"
          title={clearMatchesToast.title}
          onClose={() => setClearMatchesToast(null)}
        />
      )}
    </>
  );
}

export default RandomCallManagement;
