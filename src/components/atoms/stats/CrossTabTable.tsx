import { Text, TextTypes } from '@a-little-world/little-world-design-system';
import React from 'react';
import styled from 'styled-components';

import { BLUE_40 } from '../../../constants';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../Table';

export type CrossTabColumn = { value: string; label: string };

export type CrossTabRow = {
  value: string;
  label: string;
  /** The row's denominator: each cell is shown as a share of it. */
  total: number;
  counts: Record<string, number>;
};

/** Hex alpha appended to the shading color; the strongest share stays readable under text. */
const MAX_SHADE_ALPHA = 0x99;

const ShadedCell = styled(TableCell)<{ $share: number }>`
  background-color: ${({ $share }) =>
    `${BLUE_40}${Math.round($share * MAX_SHADE_ALPHA)
      .toString(16)
      .padStart(2, '0')}`};
  text-align: center;
`;

const HeadCell = styled(TableHead)`
  text-align: center;
`;

const CellStack = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xxxxsmall};
`;

const MutedText = styled(Text)`
  color: ${({ theme }) => theme.color.text.secondary};
`;

const formatCount = (value: number) =>
  new Intl.NumberFormat('en-US').format(value);

/**
 * Rows against columns, each cell as a share of its row ("of the women, how many want…").
 * Cells are shaded by that share so the pattern reads at a glance.
 */
function CrossTabTable({
  rowHeading,
  columns,
  rows,
}: {
  rowHeading: string;
  columns: CrossTabColumn[];
  rows: CrossTabRow[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{rowHeading}</TableHead>
          {columns.map(column => (
            <HeadCell key={column.value}>{column.label}</HeadCell>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(row => (
          <TableRow key={row.value}>
            <TableCell>
              <CellStack>
                <Text type={TextTypes.Body6} bold tag="span">
                  {row.label}
                </Text>
                <MutedText type={TextTypes.Body7} tag="span">
                  {formatCount(row.total)} users
                </MutedText>
              </CellStack>
            </TableCell>
            {columns.map(column => {
              const count = row.counts[column.value] ?? 0;
              const share = row.total ? count / row.total : 0;
              return (
                <ShadedCell key={column.value} $share={share}>
                  <CellStack>
                    <Text type={TextTypes.Body6} bold tag="span">
                      {Math.round(share * 1000) / 10}%
                    </Text>
                    <MutedText type={TextTypes.Body7} tag="span">
                      {formatCount(count)}
                    </MutedText>
                  </CellStack>
                </ShadedCell>
              );
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default CrossTabTable;
