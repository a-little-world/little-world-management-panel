import {
  Switch,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React from 'react';
import styled from 'styled-components';
import useSWR from 'swr';

import {
  type DistrictCount,
  fetchLocationStatistics,
  LOCATION_STATISTICS_URL,
  type StateCount,
} from '../../../api/locationStatistics';
import type { SplitCount } from '../../../api/profileStatistics';
import { BLUE_40 } from '../../../constants';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../atoms/Card';
import LoadingSpinner from '../../atoms/LoadingSpinner';
import HorizontalBarChart, {
  type BarData,
} from '../../atoms/stats/HorizontalBarChart';
import Stat, { StatCards } from '../../atoms/stats/Stat';
import { TopBarsCard } from './ProfileBars';
import {
  formatCount,
  percentage,
  ProfileStatsControls,
  type UserTypeFilter,
  useProfileStatsFilters,
} from './ProfileStatsControls';

// MapLibre and the shapes are large: load them only when the map is shown.
const DistrictMap = React.lazy(
  () => import(/* webpackChunkName: "district-map" */ './DistrictMap'),
);

const TOP_DISTRICTS = 15;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.medium};
  padding: ${({ theme }) => theme.spacing.small};
`;

const MutedText = styled(Text)`
  color: ${({ theme }) => theme.color.text.secondary};
`;

const CardHeaderRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xsmall};
  justify-content: space-between;
`;

const Centered = styled.div`
  display: flex;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing.large};
`;

/** A residence count as a stat: the number, and its share of all users. */
function ResidenceStat({
  label,
  count,
  users,
  userType,
}: {
  label: string;
  count: SplitCount | undefined;
  users: SplitCount | undefined;
  userType: UserTypeFilter;
}) {
  return (
    <Stat
      label={label}
      stat={count ? formatCount(count[userType]) : undefined}
      breakdown={
        count && users
          ? [
              {
                label: 'Of all users',
                value: `${percentage(count[userType], users[userType])}%`,
              },
            ]
          : undefined
      }
    />
  );
}

/** Districts with users, largest first, as a share of the users placed in a district. */
const districtBars = (
  districts: DistrictCount[],
  placed: number,
  userType: UserTypeFilter,
): BarData[] =>
  districts
    .filter(district => district[userType] > 0)
    .sort(
      (a, b) => b[userType] - a[userType] || a.name.localeCompare(b.name, 'de'),
    )
    .map(district => ({
      name: district.name,
      description: district.state,
      color: BLUE_40,
      count: formatCount(district[userType]),
      percentage: percentage(district[userType], placed),
    }));

/** Every state in official order. */
const stateBars = (
  states: StateCount[],
  placed: number,
  userType: UserTypeFilter,
): BarData[] =>
  states.map(state => ({
    name: state.name,
    color: BLUE_40,
    count: formatCount(state[userType]),
    percentage: percentage(state[userType], placed),
  }));

function LocationOverview() {
  const filters = useProfileStatsFilters();
  const { userType, startDate, endDate, dateRangeIsValid } = filters;

  const { data, error } = useSWR(
    dateRangeIsValid && startDate && endDate
      ? ([LOCATION_STATISTICS_URL, startDate, endDate] as const)
      : null,
    ([, start, end]) => fetchLocationStatistics(start, end),
  );

  const residence = data?.residence;
  const users = data?.users;
  const unplaced =
    (residence?.germany_unrecognised_postcode[userType] ?? 0) +
    (residence?.country_not_set[userType] ?? 0);
  const [showAllDistricts, setShowAllDistricts] = React.useState(false);
  // Users placed in a district: the denominator for district and state shares.
  const placed = data
    ? data.residence.germany_with_postcode[userType] -
      data.unmatched_postcodes[userType]
    : 0;
  const ranked = data ? districtBars(data.districts, placed, userType) : [];
  const visibleDistricts = showAllDistricts
    ? ranked
    : ranked.slice(0, TOP_DISTRICTS);

  return (
    <Container>
      <ProfileStatsControls id="location-user-type" filters={filters} />
      <MutedText type={TextTypes.Body6}>
        Users who signed up in the range, completed the registration form and
        still have an account: the same users as the General tab.
      </MutedText>

      {!dateRangeIsValid && (
        <Text type={TextTypes.Body6}>
          Select both a start and an end date, with the end on or after the
          start.
        </Text>
      )}
      {error && (
        <Text type={TextTypes.Body6}>Failed to load location statistics.</Text>
      )}

      {data && users && (
        <TopBarsCard
          title="Country of residence"
          description="Where users live. Each user has one country, so the bars add up to 100%."
          switchLabel="Show all countries"
          buckets={data.country_of_residence}
          users={users}
          userType={userType}
        />
      )}

      <StatCards>
        <ResidenceStat
          label="Germany, postcode given"
          count={residence?.germany_with_postcode}
          users={users}
          userType={userType}
        />
        <ResidenceStat
          label="Germany, no postcode"
          count={residence?.germany_without_postcode}
          users={users}
          userType={userType}
        />
        <ResidenceStat
          label="Living in another country"
          count={residence?.other_country}
          users={users}
          userType={userType}
        />
      </StatCards>
      {residence && unplaced > 0 && (
        <MutedText type={TextTypes.Body7}>
          Not in any card above:{' '}
          {formatCount(residence.germany_unrecognised_postcode[userType])} users
          in Germany whose postcode is not a German postcode, and{' '}
          {formatCount(residence.country_not_set[userType])} users with no
          country of residence.
        </MutedText>
      )}

      {data && !data.areas_visible && (
        <Card center={false}>
          <CardContent>
            <Text type={TextTypes.Body6}>
              The map and the city and state breakdowns need the Personal
              details permission: they are worked out from postal codes, which
              the panel only shows with that permission.
            </Text>
          </CardContent>
        </Card>
      )}

      {data?.areas_visible && (
        <>
          <Card center={false}>
            <CardHeader>
              <CardTitle>Users per city and district</CardTitle>
              <CardDescription>
                Users in Germany who gave a postcode, by the city or district it
                belongs to. Big cities (Berlin, Leipzig) are their own district;
                elsewhere postcodes are grouped into their district (Landkreis).
                Hover for counts.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <React.Suspense
                fallback={
                  <Centered>
                    <LoadingSpinner />
                  </Centered>
                }
              >
                <DistrictMap districts={data.districts} userType={userType} />
              </React.Suspense>
              {data.unmatched_postcodes[userType] > 0 && (
                <MutedText type={TextTypes.Body7}>
                  {formatCount(data.unmatched_postcodes[userType])} users gave a
                  5-digit postcode that does not exist, so they are not on the
                  map.
                </MutedText>
              )}
            </CardContent>
          </Card>

          <Card center={false}>
            <CardHeader>
              <CardHeaderRow>
                <div>
                  <CardTitle>
                    Cities and districts with the most users
                  </CardTitle>
                  <CardDescription>
                    Share of the users placed on the map.
                  </CardDescription>
                </div>
                {ranked.length > TOP_DISTRICTS && (
                  <Switch
                    label="Show all"
                    labelInline
                    checked={showAllDistricts}
                    onCheckedChange={setShowAllDistricts}
                  />
                )}
              </CardHeaderRow>
            </CardHeader>
            <CardContent>
              {ranked.length ? (
                <HorizontalBarChart data={visibleDistricts} />
              ) : (
                <Text type={TextTypes.Body6}>
                  Nobody in this range gave a postcode that is on the map.
                </Text>
              )}
            </CardContent>
          </Card>

          <Card center={false}>
            <CardHeader>
              <CardTitle>Users per state</CardTitle>
              <CardDescription>
                Share of the users placed on the map.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HorizontalBarChart
                data={stateBars(data.states, placed, userType)}
              />
            </CardContent>
          </Card>
        </>
      )}
    </Container>
  );
}

export default LocationOverview;
