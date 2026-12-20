import {
  Button,
  ButtonSizes,
  ButtonVariations,
  Text,
  TextTypes,
} from '@a-little-world/little-world-design-system';
import React, { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import styled, { useTheme } from 'styled-components';

import { CHART_SERIES_COLORS } from '../../../constants';

export type TimeSeriesRow = { x: number } & Record<string, number | null>;

export type TimeSeries = { id: string; label: string };

interface TimeSeriesChartProps {
  title: string;
  description?: string;
  rows: TimeSeriesRow[];
  series: TimeSeries[];
  formatValue?: (value: number) => string;
  marker?: { x: number; label: string };
  /** Horizontal line marking the normal value, e.g. 1 for ratios. */
  referenceY?: number;
  /** Values outside are cut off in the chart; the tooltip still shows them. */
  yDomain?: [number, number];
  /** Only the first this many series are shown at first; the rest can be turned on in the legend. */
  initiallyVisible?: number;
  /** Logarithmic y-axis, so small and large series are both readable. Zeros are left out. */
  logScale?: boolean;
  /** Defaults to powers of ten on a log scale. */
  ticks?: number[];
  allowDecimals?: boolean;
  /** Draws a dot per point and connects across missing points, for sparse series. */
  sparse?: boolean;
  getDetail?: (seriesId: string, x: number) => string | undefined;
}

const MAX_TOOLTIP_ROWS = 10;
// Colors repeat after the palette runs out; the dash pattern keeps repeated colors apart
const DASH_PATTERNS = [undefined, '6 3', '2 2'];

const seriesColor = (index: number) =>
  CHART_SERIES_COLORS[index % CHART_SERIES_COLORS.length];

const seriesDash = (index: number) =>
  DASH_PATTERNS[
    Math.floor(index / CHART_SERIES_COLORS.length) % DASH_PATTERNS.length
  ];

export const formatDay = (x: number) =>
  new Date(x).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });

const defaultFormatValue = (value: number) => value.toLocaleString();

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxsmall};
  width: 100%;
`;

const ChartArea = styled.div`
  height: 360px;
  width: 100%;
`;

const LegendList = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
`;

const LegendItem = styled.button<{ $hidden: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
  padding: ${({ theme }) => theme.spacing.xxxsmall};
  border: 1px solid ${({ theme }) => theme.color.border.subtle};
  border-radius: ${({ theme }) => theme.radius.xxxsmall};
  background: ${({ theme }) => theme.color.surface.primary};
  opacity: ${({ $hidden }) => ($hidden ? 0.4 : 1)};
  cursor: pointer;
`;

const Swatch = styled.span<{ $color: string }>`
  width: 12px;
  height: 3px;
  background: ${({ $color }) => $color};
`;

const TooltipPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xxxsmall};
  max-width: 360px;
  padding: ${({ theme }) => theme.spacing.xsmall};
  border: 1px solid ${({ theme }) => theme.color.border.subtle};
  border-radius: ${({ theme }) => theme.radius.xxsmall};
  background: ${({ theme }) => theme.color.surface.primary};
`;

const TooltipRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxsmall};
`;

interface TooltipItem {
  dataKey: string;
  name: string;
  value: number | null;
  color: string;
}

function ChartTooltip({
  active,
  payload,
  label,
  highlighted,
  formatValue,
  getDetail,
}: {
  active?: boolean;
  payload?: TooltipItem[];
  label?: number;
  highlighted: string | null;
  formatValue: (value: number) => string;
  getDetail?: TimeSeriesChartProps['getDetail'];
}) {
  if (!active || !payload?.length || label == null) return null;
  const items = payload
    .filter(item => item.value != null)
    .sort((a, b) =>
      a.dataKey === highlighted
        ? -1
        : b.dataKey === highlighted
          ? 1
          : (b.value as number) - (a.value as number),
    )
    .slice(0, MAX_TOOLTIP_ROWS);
  if (!items.length) return null;

  return (
    <TooltipPanel>
      <Text type={TextTypes.Body7} bold>
        {formatDay(label)}
      </Text>
      {items.map(item => {
        const detail = getDetail?.(item.dataKey, label);
        return (
          <TooltipRow key={item.dataKey}>
            <Swatch $color={item.color} />
            <Text type={TextTypes.Body7} tag="span">
              {item.name}
              {detail ? ` · ${detail}` : ''}:{' '}
              {formatValue(item.value as number)}
            </Text>
          </TooltipRow>
        );
      })}
    </TooltipPanel>
  );
}

export default function TimeSeriesChart({
  title,
  description,
  rows,
  series,
  formatValue = defaultFormatValue,
  marker,
  referenceY,
  yDomain,
  initiallyVisible,
  logScale = false,
  ticks,
  allowDecimals = true,
  sparse = false,
  getDetail,
}: TimeSeriesChartProps) {
  const theme = useTheme();
  const [hidden, setHidden] = useState<Set<string>>(
    () =>
      new Set(
        series.slice(initiallyVisible ?? series.length).map(line => line.id),
      ),
  );
  const [highlighted, setHighlighted] = useState<string | null>(null);

  const toggle = (id: string) =>
    setHidden(current => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const allHidden = series.every(line => hidden.has(line.id));

  const chartRows = logScale
    ? rows.map(row => {
        const positive: TimeSeriesRow = { x: row.x };
        series.forEach(line => {
          const value = row[line.id];
          positive[line.id] = value != null && value > 0 ? value : null;
        });
        return positive;
      })
    : rows;
  const largestValue = Math.max(
    1,
    ...chartRows.flatMap(row =>
      series.map(line => (hidden.has(line.id) ? 0 : (row[line.id] ?? 0))),
    ),
  );
  const logTicks = Array.from(
    { length: Math.ceil(Math.log10(largestValue)) + 1 },
    (_, power) => 10 ** power,
  );

  return (
    <Wrapper>
      <Text type={TextTypes.Heading6}>{title}</Text>
      {description && <Text type={TextTypes.Body7}>{description}</Text>}
      {!series.length ? (
        <Text type={TextTypes.Body6}>No data for this selection.</Text>
      ) : (
        <>
          <ChartArea>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartRows}
                margin={{ top: 24, right: 24, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="x"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={formatDay}
                  tick={{ fontSize: 11 }}
                  minTickGap={32}
                />
                <YAxis
                  tick={{ fontSize: 11 }}
                  tickFormatter={formatValue}
                  domain={
                    yDomain ??
                    (logScale
                      ? [1, logTicks[logTicks.length - 1]]
                      : ['auto', 'auto'])
                  }
                  scale={logScale ? 'log' : 'auto'}
                  ticks={ticks ?? (logScale ? logTicks : undefined)}
                  allowDataOverflow={Boolean(yDomain)}
                  allowDecimals={allowDecimals}
                />
                <Tooltip
                  content={
                    <ChartTooltip
                      highlighted={highlighted}
                      formatValue={formatValue}
                      getDetail={getDetail}
                    />
                  }
                />
                {referenceY != null && (
                  <ReferenceLine
                    y={referenceY}
                    stroke={theme.color.text.secondary}
                  />
                )}
                {marker && (
                  <ReferenceLine
                    x={marker.x}
                    stroke={theme.color.status.error}
                    strokeDasharray="4 4"
                    label={{
                      value: marker.label,
                      position: 'top',
                      fontSize: 11,
                    }}
                  />
                )}
                {series.map((line, index) => (
                  <Line
                    key={line.id}
                    dataKey={line.id}
                    name={line.label}
                    type="linear"
                    stroke={seriesColor(index)}
                    strokeDasharray={seriesDash(index)}
                    strokeWidth={highlighted === line.id ? 3 : 1.5}
                    strokeOpacity={
                      highlighted && highlighted !== line.id ? 0.15 : 1
                    }
                    dot={sparse ? { r: 3 } : false}
                    activeDot={{ r: 4 }}
                    connectNulls={sparse}
                    hide={hidden.has(line.id)}
                    isAnimationActive={false}
                    onMouseEnter={() => setHighlighted(line.id)}
                    onMouseLeave={() => setHighlighted(null)}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </ChartArea>
          <LegendList>
            <Button
              variation={ButtonVariations.Inline}
              size={ButtonSizes.Small}
              onClick={() =>
                setHidden(
                  allHidden ? new Set() : new Set(series.map(line => line.id)),
                )
              }
            >
              {allHidden ? 'Show all' : 'Hide all'}
            </Button>
            {series.map((line, index) => (
              <LegendItem
                key={line.id}
                type="button"
                $hidden={hidden.has(line.id)}
                onClick={() => toggle(line.id)}
                onMouseEnter={() => setHighlighted(line.id)}
                onMouseLeave={() => setHighlighted(null)}
              >
                <Swatch $color={seriesColor(index)} />
                <Text type={TextTypes.Body7} tag="span">
                  {line.label}
                </Text>
              </LegendItem>
            ))}
          </LegendList>
        </>
      )}
    </Wrapper>
  );
}
