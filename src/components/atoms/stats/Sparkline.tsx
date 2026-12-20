import React from 'react';
import { Line, LineChart, ReferenceArea, XAxis, YAxis } from 'recharts';

import { BLUE_40 } from '../../../constants';

interface SparklineProps {
  values: (number | null)[];
  /** Shades the last this many values. */
  highlightLast?: number;
  width?: number;
  height?: number;
}

/** A trend line without axes, scaled to its own values. */
export default function Sparkline({
  values,
  highlightLast,
  width = 160,
  height = 32,
}: SparklineProps) {
  const isSinglePoint = values.filter(value => value != null).length === 1;
  return (
    <LineChart
      width={width}
      height={height}
      data={values.map((value, index) => ({ index, value }))}
      margin={{ top: 2, right: 2, bottom: 2, left: 2 }}
    >
      <XAxis
        dataKey="index"
        type="number"
        hide
        domain={['dataMin', 'dataMax']}
      />
      <YAxis hide domain={[0, 'dataMax']} />
      {highlightLast && (
        <ReferenceArea
          x1={values.length - highlightLast - 0.5}
          x2={values.length - 1}
          fill={BLUE_40}
          fillOpacity={0.12}
          ifOverflow="hidden"
        />
      )}
      <Line
        dataKey="value"
        stroke={BLUE_40}
        strokeWidth={1.5}
        dot={isSinglePoint && { r: 2, fill: BLUE_40 }}
        isAnimationActive={false}
      />
    </LineChart>
  );
}
