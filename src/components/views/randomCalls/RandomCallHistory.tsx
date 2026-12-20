import {
  Button,
  ButtonVariations,
  Loading,
  LoadingSizes,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import { format } from 'date-fns';
import React from 'react';
import { useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import useSWR from 'swr';

import {
  getLobbyInstanceEndpoint,
  LobbyInstanceData,
  PaginatedLobbyHistory,
  RANDOM_CALL_LOBBY_HISTORY_ENDPOINT,
  TasksData,
} from '../../../api/randomCalls';
import {
  formatDate,
  formatDurationSeconds,
  formatEventTime,
} from '../../../helpers/date';
import {
  AudienceSegment,
  formatSuccessfulCallUserPct,
  proposalPairBreakdown,
  usersWithoutSuccessfulCall,
} from '../../../helpers/randomCallStats';
import { dataFetcher } from '../../../store';
import { DatePicker } from '../../atoms/DatePicker';
import {
  ListPanel,
  ListScroll,
  NoResultsContainer,
  PageContainer,
} from '../../atoms/PageLayout';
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
import { FiltersToolbar } from '../../blocks/FiltersToolbar';
import LobbyParticipantsTable from '../../blocks/randomCalls/LobbyParticipantsTable';
import MatchProposalsTable from '../../blocks/randomCalls/MatchProposalsTable';
import {
  Description,
  ProvisionalBucketStats,
  Section,
  SectionTitle,
  StatsGridTight,
  Title,
} from './RandomCalls.styles';

const HistoryList = styled(ListScroll)`
  overflow: auto;
`;

const DetailScroll = styled.div`
  flex: 1;
  min-height: 0;
  overflow: auto;
`;

const ProposalTabs = styled(Tabs)`
  height: auto;
`;

const DetailHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.small};
  margin-bottom: ${({ theme }) => theme.spacing.small};
`;

const ViewButton = styled.button`
  background: none;
  border: none;
  color: ${({ theme }) => theme.color.text.link};
  cursor: pointer;
  font-weight: 500;
  padding: 0;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
`;

function parseDateParam(value: string | null): Date | null {
  if (!value) return null;
  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function historyListKey(searchParams: URLSearchParams) {
  const query = new URLSearchParams();
  query.set('page', searchParams.get('page') || '1');
  query.set('page_size', searchParams.get('page_size') || '50');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  if (from) query.set('from', from);
  if (to) query.set('to', to);
  return `${RANDOM_CALL_LOBBY_HISTORY_ENDPOINT}?${query.toString()}`;
}

function RandomCallHistory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLobbyUuid = searchParams.get('lobby_uuid');
  const fromDate = parseDateParam(searchParams.get('from'));
  const toDate = parseDateParam(searchParams.get('to'));

  const { data: historyPage, error: listError } = useSWR<PaginatedLobbyHistory>(
    selectedLobbyUuid ? null : historyListKey(searchParams),
    dataFetcher,
  );

  const { data: selectedPage, error: selectedError } =
    useSWR<PaginatedLobbyHistory>(
      selectedLobbyUuid
        ? `${RANDOM_CALL_LOBBY_HISTORY_ENDPOINT}?uuid=${encodeURIComponent(selectedLobbyUuid)}`
        : null,
      dataFetcher,
    );

  const selectedLobby = selectedPage?.results[0] ?? null;
  const selectedLobbyName = selectedLobby?.name ?? null;
  const segment: AudienceSegment = selectedLobby?.is_external_session
    ? 'external'
    : 'standard';

  const { data: lobbyData, error: lobbyError } = useSWR<LobbyInstanceData>(
    selectedLobbyName && selectedLobbyUuid
      ? getLobbyInstanceEndpoint(selectedLobbyName, selectedLobbyUuid)
      : null,
    dataFetcher,
  );

  const { data: tasksData } = useSWR<TasksData>(
    selectedLobbyName && selectedLobbyUuid
      ? `/api/random_calls/lobby/${encodeURIComponent(selectedLobbyName)}/management/tasks?lobby_uuid=${encodeURIComponent(selectedLobbyUuid)}`
      : null,
    dataFetcher,
  );

  const updateSearchParam = (key: string, value?: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', 'history');
    nextParams.delete('page');
    if (!value) {
      nextParams.delete(key);
    } else {
      nextParams.set(key, value);
    }
    setSearchParams(nextParams);
  };

  const onDateChange = (key: 'from' | 'to', value: Date | null) => {
    updateSearchParam(key, value ? format(value, 'yyyy-MM-dd') : '');
  };

  const openLobby = (uuid: string) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', 'history');
    nextParams.set('lobby_uuid', uuid);
    setSearchParams(nextParams);
  };

  const closeLobby = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', 'history');
    nextParams.delete('lobby_uuid');
    setSearchParams(nextParams);
  };

  const { lobby, snapshot, proposal_statistics } = lobbyData || {};
  const proposalsAreFinal = snapshot?.proposals_are_final ?? !lobby?.is_active;
  const match_proposals = lobbyData?.match_proposals || {
    pending: [],
    accepted: [],
    rejected: [],
    expired: [],
    join_failed: [],
    dangling: [],
  };
  const lobby_participants = lobbyData?.lobby_participants || [];

  if (selectedLobbyUuid) {
    const start = selectedLobby?.start_time
      ? new Date(selectedLobby.start_time)
      : null;
    const end = selectedLobby?.end_time
      ? new Date(selectedLobby.end_time)
      : start;
    const sessionMissing =
      selectedPage && selectedPage.results.length === 0 && !selectedError;

    return (
      <PageContainer>
        <DetailHeader>
          <div>
            <Title>Session overview</Title>
            {selectedLobby && (
              <Description>
                {start ? formatDate(start, 'EEEE, d MMMM yyyy', 'de') : '—'}
                {start && end ? ` · ${formatEventTime(start, end)}` : ''}
                {` · ${selectedLobby.session_type}`}
                {selectedLobby.company_name
                  ? ` · ${selectedLobby.company_name}`
                  : ''}
              </Description>
            )}
          </div>
          <Button variation={ButtonVariations.Inline} onClick={closeLobby}>
            Back to sessions
          </Button>
        </DetailHeader>

        {(selectedError || lobbyError) && (
          <Text color="error">Could not load this session.</Text>
        )}
        {sessionMissing && (
          <Text color="secondary">This session is not in the history.</Text>
        )}
        {selectedLobbyUuid && !lobbyData && !lobbyError && !sessionMissing && (
          <Loading size={LoadingSizes.Medium} />
        )}

        {lobbyData && lobby && proposal_statistics && (
          <DetailScroll>
            {snapshot && (
              <Section>
                <SectionTitle>Overview</SectionTitle>
                <StatsGridTight>
                  <Stat
                    label="Total Users"
                    stat={snapshot.total_users}
                    breakdown={[
                      {
                        label: 'First time',
                        value: snapshot.first_time_users,
                      },
                      {
                        label: 'Returning',
                        value: snapshot.returning_users,
                      },
                    ]}
                  />
                  {segment === 'external' && (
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
                  <Stat label="Total Calls" stat={snapshot.completed_calls} />
                  <Stat
                    label="Total Call Time"
                    stat={formatDurationSeconds(snapshot.total_call_seconds, {
                      includeSeconds: false,
                    })}
                  />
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
                  {proposalsAreFinal && (
                    <Stat
                      label="Accepted Proposals"
                      stat={snapshot.proposals_accepted}
                    />
                  )}
                </StatsGridTight>
              </Section>
            )}

            <Section>
              <SectionTitle>
                {proposalsAreFinal
                  ? 'Proposal statistics'
                  : 'Live proposal statistics'}
              </SectionTitle>
              {!proposalsAreFinal && (
                <Description>
                  Operational counts — persisted bucket totals finalize when the
                  lobby ends.
                </Description>
              )}
              {lobby.is_active && (
                <StatsGridTight>
                  <Stat label="Active Users" stat={lobby.active_users_count} />
                  <Stat label="Total Users" stat={lobby.total_users_count} />
                </StatsGridTight>
              )}
              <ProvisionalBucketStats $provisional={!proposalsAreFinal}>
                <StatCards>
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
                  <Stat
                    label="Dangling Proposals"
                    stat={proposal_statistics.dangling_count}
                  />
                </StatCards>
              </ProvisionalBucketStats>
            </Section>

            <Section>
              <SectionTitle>Lobby Participants</SectionTitle>
              <LobbyParticipantsTable
                participants={lobby_participants}
                showStatus={false}
                segment={segment}
              />
            </Section>

            <Section>
              <SectionTitle>Proposals</SectionTitle>
              <ProposalTabs defaultValue="accepted">
                <TabsList>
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
                  <TabsTrigger value="dangling">
                    Dangling ({proposal_statistics.dangling_count})
                  </TabsTrigger>
                </TabsList>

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
                    matches={match_proposals.join_failed}
                    segment={segment}
                    emptyMessage="No failed joins."
                  />
                </TabsContent>
                <TabsContent value="dangling">
                  <MatchProposalsTable
                    matches={match_proposals.dangling}
                    segment={segment}
                    emptyMessage="No dangling proposals."
                  />
                </TabsContent>
              </ProposalTabs>
            </Section>

            {tasksData && (
              <Section>
                <SectionTitle>Celery Tasks</SectionTitle>
                <StatCards>
                  <Stat
                    label="Total Tasks"
                    stat={tasksData.statistics.total}
                  />
                  <Stat
                    label="Successful"
                    stat={tasksData.statistics.success}
                  />
                  <Stat label="Failed" stat={tasksData.statistics.failure} />
                  <Stat label="Pending" stat={tasksData.statistics.pending} />
                </StatCards>
              </Section>
            )}
          </DetailScroll>
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Title>Random Call History</Title>
      <Description>
        Sessions that have ended, standard and external. Open a row to see its
        details.
      </Description>

      <FiltersToolbar
        paginationList={historyPage}
        isLoading={!historyPage && !listError}
        loadingText="Loading sessions..."
        showPageSizeDropdown
        showPagination
      >
        <DatePicker
          label="From"
          date={fromDate}
          setDate={date => onDateChange('from', date)}
          disableFutureDays
        />
        <DatePicker
          label="To"
          date={toDate}
          setDate={date => onDateChange('to', date)}
          disableFutureDays
        />
      </FiltersToolbar>

      {listError && <Text color="error">Could not load the session list.</Text>}
      {!historyPage && !listError && <Loading size={LoadingSizes.Medium} />}

      {historyPage && (
        <ListPanel>
          <HistoryList>
            {historyPage.results.length === 0 ? (
              <NoResultsContainer>
                <Text type={TextTypes.Body3}>No sessions in this range.</Text>
              </NoResultsContainer>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Session Type</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyPage.results.map(lobbyItem => {
                    const start = lobbyItem.start_time
                      ? new Date(lobbyItem.start_time)
                      : null;
                    const end = lobbyItem.end_time
                      ? new Date(lobbyItem.end_time)
                      : start;
                    return (
                      <TableRow key={lobbyItem.uuid}>
                        <TableCell>
                          {start
                            ? formatDate(start, 'EEEE, d MMMM yyyy', 'de')
                            : '—'}
                        </TableCell>
                        <TableCell>
                          {start && end ? formatEventTime(start, end) : '—'}
                        </TableCell>
                        <TableCell>{lobbyItem.session_type}</TableCell>
                        <TableCell>{lobbyItem.company_name ?? '—'}</TableCell>
                        <TableCell>
                          <ViewButton
                            type="button"
                            onClick={() => openLobby(lobbyItem.uuid)}
                          >
                            View
                          </ViewButton>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </HistoryList>
        </ListPanel>
      )}
    </PageContainer>
  );
}

export default RandomCallHistory;
