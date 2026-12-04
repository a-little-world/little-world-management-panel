import {
  Card,
  ChevronRightIcon,
  Link,
  Text,
} from '@a-little-world/little-world-design-system';
import { isNumber } from 'lodash';
import React from 'react';
import { styled } from 'styled-components';

import { MATCH_SUCCESS_DOCUMENTATION_ROUTE } from '../../../router/routes';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '../../atoms/HoverCard';
import LoadingSpinner from '../../atoms/LoadingSpinner';
import { usePageHeader } from '../LayoutHeaderContext';

export const SectionTitle = styled(Text)`
  font-weight: bold;
  margin-bottom: ${({ theme }) => theme.spacing.xxsmall};
`;

export const Container = styled.div`
  padding: ${({ theme }) => theme.spacing.small};
`;

export const Sections = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.medium};
  flex-wrap: wrap;
`;

export const Section = styled.div<{ $fullWidth?: boolean }>`
  margin-bottom: ${({ theme }) => theme.spacing.small};
  display: flex;
  flex-direction: column;
  flex: 1;

  ${({ $fullWidth }) =>
    $fullWidth &&
    `
    flex: 1 0 100%;
    width: 100%`}
`;

export const SectionR = styled.div<{ $fullWidth?: boolean }>`
  margin-bottom: ${({ theme }) => theme.spacing.small};
  display: flex;
  flex-direction: row;
  flex: 1;

  ${({ $fullWidth }) =>
    $fullWidth &&
    `
    flex: 1 0 100%;
    width: 100%`}
`;

export const SectionCard = styled(Card)`
  flex: 1;
`;

export const Description = styled(Text)`
  margin-bottom: ${({ theme }) => theme.spacing.large};
`;

// Two shared rows (header, body) that every phase column subgrids into, so the tallest
// header sets the height for all of them and their bottom borders line up.
export const BucketsContainer = styled.ul`
  display: grid;
  grid-auto-flow: column;
  grid-template-rows: auto 1fr;
  column-gap: ${({ theme }) => theme.spacing.large};
  row-gap: ${({ theme }) => theme.spacing.xxsmall};
  margin: ${({ theme }) => theme.spacing.small} 0;
`;

export const Bucket = styled.li`
  display: grid;
  grid-row: 1 / span 2;
  grid-template-rows: subgrid;
`;

export const BucketBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

export const SubBucket = styled.li`
  gap: ${({ theme }) => theme.spacing.xxsmall};
  display: flex;
`;

export const StyledChevron = styled(ChevronRightIcon)`
  grid-row: 1;
  align-self: center;
  color: ${({ theme }) => theme.color.text.accent};
`;

// `count` is optional on purpose: these overviews render their structure before the
// counts arrive, and an absent number shows an inline spinner in place of that one value.
export const Count = ({
  className,
  count,
  label,
}: {
  className?: string;
  count?: number;
  label?: string;
}) => {
  if (isNumber(count))
    return (
      <Text className={className} tag="span" bold={!!label}>
        {label ? `${label}: ${count}` : `(${count})`}
      </Text>
    );

  return <LoadingSpinner className={className} inline />;
};

export function HoverableLiveListDescription({
  title,
  description,
  linkTo,
  count,
  showCount = true,
}: {
  title: string;
  description: string;
  linkTo: string;
  count?: number;
  showCount?: boolean;
}) {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Link to={linkTo} className="flex ">
          <>
            <span>{title}</span>
            {showCount && (
              <>
                {' '}
                <Count count={count} />
              </>
            )}
          </>
        </Link>
      </HoverCardTrigger>
      <HoverCardContent>
        <Text>{description}</Text>
        <Count count={count} label={'Current users'} />
      </HoverCardContent>
    </HoverCard>
  );
}

export function DetailsOpenLink({
  title,
  description,
  onClick = () => {},
}: {
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Link onClick={onClick} className="flex ">
          <>
            <span>{title}</span>
          </>
        </Link>
      </HoverCardTrigger>
      <HoverCardContent>
        <Text>{description}</Text>
      </HoverCardContent>
    </HoverCard>
  );
}

const HeaderDocsLink = styled(Link).attrs({
  textDecoration: false,
})`
  color: ${({ theme }) => theme.color.text.info};
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
`;

export function useMatchSuccessPageHeader() {
  usePageHeader({
    showMenu: true,
    actions: (
      <HeaderDocsLink to={MATCH_SUCCESS_DOCUMENTATION_ROUTE}>
        How match success is measured?
      </HeaderDocsLink>
    ),
  });
}
