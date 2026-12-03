import { Text, TextTypes } from '@a-little-world/little-world-design-system';
import * as React from 'react';
import { styled } from 'styled-components';

import type { PartitionBucket, PartitionGroup } from '../../../api/userJourney';
import { Count } from './JourneyStyles';

const GroupStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

const NestedGroups = styled(GroupStack)`
  padding-left: ${({ theme }) => theme.spacing.xsmall};
`;

const BucketList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
`;

const Summary = styled.summary`
  cursor: pointer;
`;

const GroupTitle = styled(Text).attrs({
  type: TextTypes.Body6,
  bold: true,
  tag: 'span' as const,
})`
  color: ${({ theme }) => theme.color.text.secondary};
`;

function groupBucketIds(group: PartitionGroup): string[] {
  return [
    ...group.buckets.map(bucket => bucket.list_id),
    ...group.groups.flatMap(groupBucketIds),
  ];
}

/** Undefined until counts arrive, so the subtotal shows the same inline spinner as a cell. */
function subtotal(
  group: PartitionGroup,
  counts: Record<string, number> | undefined,
): number | undefined {
  if (!counts) return undefined;
  return groupBucketIds(group).reduce((sum, id) => sum + (counts[id] ?? 0), 0);
}

type PartitionGroupsProps = {
  groups: PartitionGroup[];
  counts?: Record<string, number>;
  /** Draws one cell — owned by the chart, so grouped and flat phases render cells alike. */
  renderBucket: (bucket: PartitionBucket) => React.ReactNode;
  nested?: boolean;
};

/**
 * Server-defined layout groups inside a partition phase ("In progress", "Stalled or ended",
 * …), each with a subtotal of the cells beneath it. Groups never change membership — the
 * phase total still sums the flat cell list. A group the server marks `collapsed` renders
 * as a native `<details>` so its subtotal stays visible while its cells are hidden.
 */
function PartitionGroups({
  groups,
  counts,
  renderBucket,
  nested = false,
}: PartitionGroupsProps) {
  const Stack = nested ? NestedGroups : GroupStack;

  return (
    <Stack>
      {groups.map(group => {
        const header = (
          <>
            <GroupTitle>{group.title} </GroupTitle>
            <Count count={subtotal(group, counts)} />
          </>
        );
        const body = group.buckets.length ? (
          <BucketList>{group.buckets.map(renderBucket)}</BucketList>
        ) : (
          <PartitionGroups
            groups={group.groups}
            counts={counts}
            renderBucket={renderBucket}
            nested
          />
        );

        return group.collapsed ? (
          <details key={group.id}>
            <Summary>{header}</Summary>
            {body}
          </details>
        ) : (
          <GroupStack key={group.id}>
            <div>{header}</div>
            {body}
          </GroupStack>
        );
      })}
    </Stack>
  );
}

export default PartitionGroups;
