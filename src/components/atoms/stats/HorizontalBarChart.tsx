import { Text, TextTypes } from '@a-little-world/little-world-design-system';
import React from 'react';
import styled from 'styled-components';

import { RED_40 } from '../../../constants';
import type { FunnelBarSegment } from '../../../helpers/stats';

export interface BarData {
  name: string;
  color?: string;
  description?: string;
  count: string | number;
  percentage: number;
  label?: string;
  longDescription?: string;
  /** Extra line under the description (e.g. the stage's deleted accounts) */
  detail?: string;
  /** When set (merged funnel step, stage dropout), the filled bar is split by share of each part */
  segments?: FunnelBarSegment[];
}

const getDefaultColor = (total: number, index: number) => {
  const color =
    index + 1 === total
      ? '#16891c'
      : `#1c64f2${index ? Math.floor((1 - index / total) * 100) : ''}`;

  return color;
};

const NAME_COLUMN_MIN_WIDTH = '160px';
const BAR_COLUMN_MIN_WIDTH = '240px';

const ChartWrapper = styled.div`
  width: 100%;
`;

const Grid = styled.div`
  display: grid;
  width: 100%;
  /* Space goes to the name/description column first: it grows up to its
     single-line width, and only wraps once the bar is down to its minimum.
     The bar takes whatever is left. */
  grid-template-columns:
    minmax(${NAME_COLUMN_MIN_WIDTH}, max-content)
    max-content minmax(${BAR_COLUMN_MIN_WIDTH}, 1fr) max-content;
  margin-bottom: ${({ theme }) => theme.spacing.small};
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xsmall};
`;

const ChartContainer = styled.div`
  display: contents;
`;

const NameColumn = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;
  overflow-wrap: anywhere;
`;

const Name = styled(Text)`
  margin: 0;
  font-weight: bold;
`;

const Description = styled(Text)`
  margin: 0;
  color: ${({ theme }) => theme.color.text.tertiary};
`;

const Detail = styled(Text)`
  margin: 0;
  color: ${RED_40};
`;

const BarContainer = styled.div`
  position: relative;
  height: 30px;
  background-color: #e0e0e0;
  border-radius: 15px;
  overflow: hidden;
`;

const FilledBar = styled.div<{ $color?: string; $percentage: number }>`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: ${({ $percentage }) => $percentage}%;
  background-color: ${({ $color }) => $color || '#4299e1'};
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: ${({ theme }) => theme.spacing.small};
  color: white;
  font-weight: bold;
  box-sizing: border-box;
`;

/**
 * Same shell as FilledBar. The segments fill its whole width and the percentage is
 * laid over them; a label beside the track would leave the end of the bar unfilled,
 * so the fill would stop short of the percentage it shows.
 */
const SegmentedFilledBar = styled.div<{ $percentage: number }>`
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: ${({ $percentage }) => $percentage}%;
  border-radius: 15px;
  overflow: hidden;
  color: white;
  font-weight: bold;
`;

const SegmentTrack = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: row;
  align-items: stretch;
`;

const BarSegment = styled.div<{
  $flex: number;
  $color: string;
}>`
  flex: ${({ $flex }) => $flex} 1 0;
  min-width: 0;
  background-color: ${({ $color }) => $color};
`;

const BarPercentageLabel = styled.span`
  position: absolute;
  top: 50%;
  right: ${({ theme }) => theme.spacing.small};
  transform: translateY(-50%);
  text-shadow: 0 0 2px rgba(0, 0, 0, 0.35);
`;

const CountColumn = styled(Text)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
`;

const LabelColumn = styled(Text)`
  display: flex;
  align-items: center;
  justify-content: flex-end;
`;

const StyledTitle = styled(Text)`
  margin-bottom: ${({ theme }) => theme.spacing.small};
`;

interface HorizontalBarChartProps {
  data: BarData[];
  title?: string;
}

const SEGMENT_COLORS = [
  '#172554',
  '#1e3a8a',
  '#1e40af',
  '#1d4ed8',
  '#2563eb',
  '#3b82f6',
  '#60a5fa',
  '#0ea5e9',
  '#38bdf8',
  '#7dd3fc',
  '#06b6d4',
  '#22d3ee',
];

function getSegmentColor(segmentIndex: number, segmentCount: number) {
  if (segmentCount <= 0) return SEGMENT_COLORS[0];
  const maxIdx = SEGMENT_COLORS.length - 1;
  if (segmentCount === 1) return SEGMENT_COLORS[Math.floor(maxIdx / 2)];
  const t = segmentIndex / (segmentCount - 1);
  return SEGMENT_COLORS[Math.round(t * maxIdx)];
}

function renderBarFill(item: BarData, index: number, totalRows: number) {
  const pct = item.percentage;
  const baseColor = item.color || getDefaultColor(totalRows, index);
  const visible =
    item.segments?.filter(s => s.count > 0 && s.fraction > 0) ?? [];
  // Segments that name a color (e.g. deleted accounts) are drawn against the
  // bar's own color; segments with none (merged steps) share a gradient.
  const hasExplicitColors = visible.some(s => s.color);

  if (visible.length >= 2) {
    return (
      <SegmentedFilledBar $percentage={pct}>
        <SegmentTrack>
          {visible.map((seg, si) => (
            <BarSegment
              key={`${seg.label}-${si}`}
              $flex={seg.fraction}
              $color={
                seg.color ??
                (hasExplicitColors
                  ? baseColor
                  : getSegmentColor(si, visible.length))
              }
              title={`${seg.label}: ${seg.count}`}
            />
          ))}
        </SegmentTrack>
        <BarPercentageLabel>{pct}%</BarPercentageLabel>
      </SegmentedFilledBar>
    );
  }

  // One segment left: draw the bar whole, in that segment's color if it names one
  // (e.g. every account in the stage was deleted there).
  return (
    <FilledBar $percentage={pct} $color={visible[0]?.color ?? baseColor}>
      {pct}%
    </FilledBar>
  );
}

const HorizontalBarChart: React.FC<HorizontalBarChartProps> = ({
  data,
  title,
}) => {
  return (
    <ChartWrapper>
      {title && (
        <StyledTitle tag="h3" type={TextTypes.Heading5}>
          {title}
        </StyledTitle>
      )}
      <Grid>
        {data.map((item, index) => (
          <ChartContainer key={index}>
            <NameColumn>
              <Name tag="h4">{item.name}</Name>
              {item.description ? (
                <Description type={TextTypes.Body6}>
                  {item.description}
                </Description>
              ) : null}
              {item.detail ? (
                <Detail type={TextTypes.Body6}>{item.detail}</Detail>
              ) : null}
            </NameColumn>
            <CountColumn>{item.count}</CountColumn>
            <BarContainer>
              {renderBarFill(item, index, data.length)}
            </BarContainer>
            <LabelColumn tag="label" type={TextTypes.Body6}>
              {item.label ?? `${item.percentage}%`}
            </LabelColumn>
          </ChartContainer>
        ))}
      </Grid>
    </ChartWrapper>
  );
};

// Example usage
const exampleData: BarData[] = [
  {
    name: 'Revenue Growth',
    description: 'Year-over-year comparison',
    count: 'Long ones',
    percentage: 75,
    label: 'Q2 2024',
  },
  {
    name: 'Customer Satisfaction',
    description: 'Net Promoter Score',
    count: 'Short ones',
    percentage: 92,
    label: 'Current',
  },
  {
    name: 'Product Adoption',
    description: 'New feature usage',
    count: '800',
    percentage: 65,
    label: 'This Month',
  },
];

export const BarChart = () => (
  <HorizontalBarChart data={exampleData} title="User Funnel" />
);

export default HorizontalBarChart;
