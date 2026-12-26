import {
  Switch,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React from 'react';
import styled from 'styled-components';

import type { ProfileBucket, SplitCount } from '../../../api/profileStatistics';
import { BLUE_40 } from '../../../constants';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../../atoms/Card';
import HorizontalBarChart, {
  type BarData,
} from '../../atoms/stats/HorizontalBarChart';
import {
  formatCount,
  percentage,
  type UserTypeFilter,
} from './ProfileStatsControls';

/** Bar helpers shared by the profile tabs (General, Location). */

const TOP_ROWS = 10;

const CardHeaderRow = styled.div`
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xsmall};
  justify-content: space-between;
`;

const MutedText = styled(Text)`
  color: ${({ theme }) => theme.color.text.secondary};
`;

/**
 * One bar per bucket, as a share of the users in the selected user type.
 * Every bar gets the same color: the chart's default turns the last row green, which marks
 * the final stage of a funnel and would single out an arbitrary bucket here.
 */
export const toBars = (
  buckets: ProfileBucket[],
  users: SplitCount,
  userType: UserTypeFilter,
): BarData[] =>
  buckets.map(bucket => ({
    name: bucket.label,
    color: BLUE_40,
    count: formatCount(bucket[userType]),
    percentage: percentage(bucket[userType], users[userType]),
    description:
      userType === 'total'
        ? `${formatCount(bucket.volunteers)} volunteers · ${formatCount(bucket.learners)} learners`
        : undefined,
  }));

/**
 * A long, largest-first list: the top rows, with a switch to show the rest. Buckets with
 * nobody of the selected user type are dropped, so the top rows stay meaningful.
 */
export function TopBarsCard({
  title,
  description,
  switchLabel,
  buckets,
  users,
  userType,
  footnote,
}: {
  title: string;
  description: React.ReactNode;
  switchLabel: string;
  buckets: ProfileBucket[];
  users: SplitCount;
  userType: UserTypeFilter;
  footnote?: React.ReactNode;
}) {
  const [showAll, setShowAll] = React.useState(false);
  const nonEmpty = buckets.filter(bucket => bucket[userType] > 0);
  const visible = showAll ? nonEmpty : nonEmpty.slice(0, TOP_ROWS);

  return (
    <Card center={false}>
      <CardHeader>
        <CardHeaderRow>
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {nonEmpty.length > TOP_ROWS && (
            <Switch
              label={switchLabel}
              labelInline
              checked={showAll}
              onCheckedChange={setShowAll}
            />
          )}
        </CardHeaderRow>
      </CardHeader>
      <CardContent>
        <HorizontalBarChart data={toBars(visible, users, userType)} />
        {footnote && <MutedText type={TextTypes.Body7}>{footnote}</MutedText>}
      </CardContent>
    </Card>
  );
}
