import {
  Button,
  ButtonAppearance,
  ButtonSizes,
  Card,
  CardHeader,
  Tag,
  TagAppearance,
  TagSizes,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React from 'react';
import styled from 'styled-components';
import useSWR from 'swr';

import {
  createMatchingPlan,
  optimizeMatchingPlan,
  precomputeMatchingPlan,
} from '../../api/index';
import { dataFetcher } from '../../store';

const Panel = styled(Card)`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.small};
  padding: ${({ theme }) => theme.spacing.medium};
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.small};
  flex-wrap: wrap;
`;

const BatchRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.small};
  padding: ${({ theme }) => theme.spacing.xxsmall} 0;
  border-bottom: 1px solid ${({ theme }) => theme.color.border.subtle};
`;

const PlanStatus = ({ status }: { status: string }) => {
  const appearance =
    status === 'ready'
      ? TagAppearance.success
      : status === 'failed'
        ? TagAppearance.error
        : TagAppearance.outline;
  return (
    <Tag appearance={appearance} size={TagSizes.small}>
      {status}
    </Tag>
  );
};

export function MatchingPlanPanel() {
  const { data: plans, mutate, isLoading } = useSWR<any[]>(
    '/api/matching/matching_plans/',
    dataFetcher,
  );
  const latest = plans?.[0];
  const { data: plan, mutate: mutatePlan } = useSWR<any>(
    latest && latest.status !== 'archived'
      ? `/api/matching/matching_plans/${latest.id}/`
      : null,
    dataFetcher,
    {
      refreshInterval: latest?.status === 'precomputing' ? 1000 : 0,
    },
  );
  const { data: suggestions } = useSWR<any>(
    plan?.status === 'ready'
      ? `/api/matching/matching_plans/${plan.id}/suggestions/`
      : null,
    dataFetcher,
  );

  const refresh = () => {
    mutate();
    mutatePlan();
  };

  return (
    <Panel>
      <CardHeader>Matching plan</CardHeader>
      <Text type={TextTypes.Body5}>
        Prepare an ordered plan, precompute its scores, then review suggestions
        batch by batch. Nothing is sent until you use the normal match actions.
      </Text>
      {isLoading ? (
        <Text>Loading plans...</Text>
      ) : !latest || latest.status === 'archived' ? (
        <Row>
          <Button
            size={ButtonSizes.Small}
            appearance={ButtonAppearance.Primary}
            onClick={() =>
              createMatchingPlan({
                onSuccess: refresh,
                onError: error => console.error(error),
              })
            }
          >
            Prepare matching plan
          </Button>
        </Row>
      ) : (
        <>
          <Row>
            <PlanStatus status={plan?.status ?? latest.status} />
            <Text type={TextTypes.Body5}>
              {plan?.batches?.length ?? latest.batches?.length ?? 0} batches
            </Text>
            {plan?.progress?.total_pairs ? (
              <Text type={TextTypes.Body5}>
                {plan.progress.processed_pairs ?? 0} /{' '}
                {plan.progress.total_pairs} pairs scored
              </Text>
            ) : null}
            <Button
              size={ButtonSizes.Small}
              appearance={ButtonAppearance.Secondary}
              disabled={plan?.status === 'precomputing'}
              onClick={() =>
                precomputeMatchingPlan({
                  id: latest.id,
                  onSuccess: refresh,
                  onError: error => console.error(error),
                })
              }
            >
              Precompute scores
            </Button>
            <Button
              size={ButtonSizes.Small}
              appearance={ButtonAppearance.Primary}
              disabled={plan?.status !== 'ready'}
              onClick={() =>
                optimizeMatchingPlan({
                  id: latest.id,
                  onSuccess: refresh,
                  onError: error => console.error(error),
                })
              }
            >
              Optimise plan
            </Button>
          </Row>
          {(plan?.batches ?? latest.batches ?? []).map((batch: any) => {
            const result = suggestions?.batches?.find(
              (entry: any) => entry.order === batch.order,
            );
            return (
              <BatchRow key={batch.order}>
                <div>
                  <Text type={TextTypes.Body5} bold>
                    {batch.order}. {batch.label}
                  </Text>
                  <Text type={TextTypes.Body5}>
                    {batch.stats?.learners ?? batch.learner_ids?.length ?? 0}{' '}
                    learners,{' '}
                    {batch.stats?.volunteers ??
                      batch.volunteer_ids?.length ??
                      0}{' '}
                    volunteers
                  </Text>
                </div>
                <Text type={TextTypes.Body5}>
                  {result ? `${result.matches?.length ?? 0} suggestions` : 'Not optimised yet'}
                </Text>
              </BatchRow>
            );
          })}
        </>
      )}
    </Panel>
  );
}

export default MatchingPlanPanel;
