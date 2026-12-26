import { Text, TextTypes } from '@a-little-world/little-world-design-system';
import React from 'react';
import styled from 'styled-components';
import useSWR from 'swr';

import {
  fetchProfileStatistics,
  PROFILE_STATISTICS_URL,
  type ProfileCrossTab,
  type ProfileDistribution,
  type ProfileGroupBucket,
  type SplitCount,
} from '../../../api/profileStatistics';
import { BLUE_40 } from '../../../constants';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../atoms/Card';
import CrossTabTable, {
  type CrossTabRow,
} from '../../atoms/stats/CrossTabTable';
import HorizontalBarChart, {
  type BarData,
} from '../../atoms/stats/HorizontalBarChart';
import Stat, { StatCards } from '../../atoms/stats/Stat';
import { toBars, TopBarsCard } from './ProfileBars';
import {
  formatCount,
  percentage,
  ProfileStatsControls,
  type UserTypeFilter,
  useProfileStatsFilters,
} from './ProfileStatsControls';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.medium};
  padding: ${({ theme }) => theme.spacing.small};
`;

const MutedText = styled(Text)`
  color: ${({ theme }) => theme.color.text.secondary};
`;

function DistributionCard({
  title,
  description,
  distribution,
  users,
  userType,
}: {
  title: string;
  description: string;
  distribution: ProfileDistribution;
  users: SplitCount;
  userType: UserTypeFilter;
}) {
  return (
    <Card center={false}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <HorizontalBarChart
          data={toBars(distribution.buckets, users, userType)}
        />
        {!distribution.balanced && (
          <MutedText type={TextTypes.Body7}>
            {formatCount(distribution.uncovered_count)} users have a value that
            is no longer an option, so the bars do not add up to 100%.
          </MutedText>
        )}
      </CardContent>
    </Card>
  );
}

/** Bars for a single user type: a share of that type's users, not of everyone. */
const toGroupBars = (buckets: ProfileGroupBucket[], users: number): BarData[] =>
  buckets.map(bucket => ({
    name: bucket.label,
    color: BLUE_40,
    count: formatCount(bucket.count),
    percentage: percentage(bucket.count, users),
  }));

/**
 * Rows and columns with nobody in them for the selected user type are left out: they are
 * all-zero ("Not set" preference never occurs, since the field has a default).
 */
const toCrossTab = (crossTab: ProfileCrossTab, userType: UserTypeFilter) => {
  const rows: CrossTabRow[] = crossTab.rows
    .filter(row => row.users[userType] > 0)
    .map(row => ({
      value: row.value,
      label: row.label,
      total: row.users[userType],
      counts: Object.fromEntries(
        row.cells.map(cell => [cell.value, cell[userType]]),
      ),
    }));
  const columns = crossTab.columns.filter(column =>
    rows.some(row => row.counts[column.value] > 0),
  );
  return { rows, columns };
};

function GeneralOverview() {
  const filters = useProfileStatsFilters();
  const { userType, startDate, endDate, dateRangeIsValid } = filters;

  const { data, error, isLoading } = useSWR(
    dateRangeIsValid && startDate && endDate
      ? ([PROFILE_STATISTICS_URL, startDate, endDate] as const)
      : null,
    ([, start, end]) => fetchProfileStatistics(start, end),
  );

  const users = data?.users;

  return (
    <Container>
      <ProfileStatsControls id="general-user-type" filters={filters} />
      <MutedText type={TextTypes.Body6}>
        Users who signed up in the range, completed the registration form and
        still have an account. Every percentage is a share of those users.
      </MutedText>

      {!dateRangeIsValid && (
        <Text type={TextTypes.Body6}>
          Select both a start and an end date, with the end on or after the
          start.
        </Text>
      )}
      {error && (
        <Text type={TextTypes.Body6}>Failed to load profile statistics.</Text>
      )}

      <StatCards>
        <Stat
          label="Users (form completed)"
          stat={
            users ? formatCount(users[userType]) : isLoading ? undefined : '-'
          }
          breakdown={
            users && userType === 'total'
              ? [
                  { label: 'Volunteers', value: formatCount(users.volunteers) },
                  { label: 'Learners', value: formatCount(users.learners) },
                ]
              : undefined
          }
        />
        <Stat
          label="Phone number provided"
          stat={
            data && users
              ? `${percentage(data.phone_number_provided[userType], users[userType])}%`
              : isLoading
                ? undefined
                : '-'
          }
          breakdown={
            data && users
              ? [
                  {
                    label: 'Users',
                    value: `${formatCount(data.phone_number_provided[userType])} of ${formatCount(users[userType])}`,
                  },
                ]
              : undefined
          }
        />
      </StatCards>

      {data && users && (
        <>
          <DistributionCard
            title="Gender"
            description="What users selected as their own gender."
            distribution={data.gender}
            users={users}
            userType={userType}
          />
          <DistributionCard
            title="Gender preference"
            description="Which gender users want their partner to be."
            distribution={data.partner_gender}
            users={users}
            userType={userType}
          />
          <Card center={false}>
            <CardHeader>
              <CardTitle>Gender preference by own gender</CardTitle>
              <CardDescription>
                Each row is one gender; the cells show what share of them want a
                partner of each gender. Rows add up to 100%.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <CrossTabTable
                rowHeading="Own gender"
                {...toCrossTab(data.gender_by_partner_gender, userType)}
              />
              {!data.gender_by_partner_gender.balanced && (
                <MutedText type={TextTypes.Body7}>
                  Some users have a preference that is no longer an option, so
                  not every row adds up to 100%.
                </MutedText>
              )}
            </CardContent>
          </Card>
          {userType !== 'volunteers' && (
            <Card center={false}>
              <CardHeader>
                <CardTitle>Target group (learners)</CardTitle>
                <CardDescription>
                  The groups learners say they belong to. Learners can pick
                  several, so the bars add up to more than 100%. Shares are of{' '}
                  {formatCount(data.learner_groups.users)} learners.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HorizontalBarChart
                  data={toGroupBars(
                    data.learner_groups.buckets,
                    data.learner_groups.users,
                  )}
                />
              </CardContent>
            </Card>
          )}
          {userType !== 'learners' && (
            <Card center={false}>
              <CardHeader>
                <CardTitle>Wanted target group (volunteers)</CardTitle>
                <CardDescription>
                  The group volunteers want to be matched with. Shares are of{' '}
                  {formatCount(data.volunteer_wanted_group.users)} volunteers.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HorizontalBarChart
                  data={toGroupBars(
                    data.volunteer_wanted_group.buckets,
                    data.volunteer_wanted_group.users,
                  )}
                />
                {!data.volunteer_wanted_group.balanced && (
                  <MutedText type={TextTypes.Body7}>
                    {formatCount(data.volunteer_wanted_group.uncovered_count)}{' '}
                    volunteers have a value that is no longer an option, so the
                    bars do not add up to 100%.
                  </MutedText>
                )}
              </CardContent>
            </Card>
          )}
          <TopBarsCard
            title="Interests"
            description="Users who selected each interest. Users pick several, so the bars add up to more than 100%."
            switchLabel="Show all interests"
            buckets={data.interests.buckets}
            users={users}
            userType={userType}
            footnote={
              data.interests.none_selected[userType] > 0
                ? `${formatCount(data.interests.none_selected[userType])} users have no interest selected.`
                : undefined
            }
          />
          <TopBarsCard
            title="Languages spoken"
            description="Users who listed each language. Users can list several, so the bars add up to more than 100%. German includes every learner, as it is the language they are learning."
            switchLabel="Show all languages"
            buckets={data.languages}
            users={users}
            userType={userType}
          />
        </>
      )}
    </Container>
  );
}

export default GeneralOverview;
