import CheckOutlined from '@mui/icons-material/CheckOutlined';
import DeleteOutlined from '@mui/icons-material/DeleteOutlined';
import EditOutlined from '@mui/icons-material/EditOutlined';
import UndoOutlined from '@mui/icons-material/UndoOutlined';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import type { ColumnDef } from '../../data/moduleRegistry';
import type { TableRow as DataRow } from '../../data/mockData';
import { StatusChip } from './StatusChip';

function isStatusLike(key: string, value: string | number): boolean {
  if (typeof value !== 'string') {
    return false;
  }
  return /status|stage|health|priority|type/i.test(key) || /_/.test(value);
}

interface DataTableProps {
  columns: ColumnDef[];
  rows: DataRow[];
  searchPlaceholder?: string;
  onEdit?: (row: DataRow) => void;
  /** When set, Edit is shown only for rows that return true. */
  canEditRow?: (row: DataRow) => boolean;
  onDelete?: (row: DataRow) => void;
  onApprove?: (row: DataRow) => void;
  onRevert?: (row: DataRow) => void;
}

export function DataTable({
  columns,
  rows,
  searchPlaceholder = 'Search',
  onEdit,
  canEditRow,
  onDelete,
  onApprove,
  onRevert,
}: DataTableProps) {
  const [query, setQuery] = useState('');
  const showActions = Boolean(onEdit || onDelete || onApprove || onRevert);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return rows;
    }
    return rows.filter((row) =>
      columns.some((column) =>
        String(row[column.key] ?? '')
          .toLowerCase()
          .includes(needle),
      ),
    );
  }, [columns, query, rows]);

  const columnCount = columns.length + (showActions ? 1 : 0);

  return (
    <Paper variant="outlined">
      <Box sx={{ p: 2 }}>
        <TextField
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder}
          size="small"
          fullWidth
        />
      </Box>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  sx={{
                    fontWeight: 700,
                    ...(column.key === 'id'
                      ? { whiteSpace: 'nowrap', width: '1%' }
                      : undefined),
                  }}
                >
                  {column.label}
                </TableCell>
              ))}
              {showActions ? (
                <TableCell sx={{ fontWeight: 700, width: 148 }} align="right">
                  Actions
                </TableCell>
              ) : null}
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((row) => {
              const canApprove = Boolean(row.canApprove);
              const canEdit = Boolean(onEdit) && (canEditRow ? canEditRow(row) : true);
              return (
                <TableRow key={String(row._id ?? row.id)} hover>
                  {columns.map((column) => {
                    const value = row[column.key] ?? '';
                    const isIdColumn = column.key === 'id';
                    return (
                      <TableCell
                        key={column.key}
                        sx={
                          isIdColumn
                            ? {
                                whiteSpace: 'nowrap',
                                width: '1%',
                                minWidth: 72,
                                verticalAlign: 'middle',
                              }
                            : undefined
                        }
                      >
                        {isIdColumn || !isStatusLike(column.key, value) ? (
                          value
                        ) : (
                          <StatusChip value={value} />
                        )}
                      </TableCell>
                    );
                  })}
                  {showActions ? (
                    <TableCell align="right">
                      <Stack direction="row" sx={{ gap: 0.25, justifyContent: 'flex-end' }}>
                        {onApprove && canApprove ? (
                          <Tooltip title="Approve">
                            <IconButton
                              size="small"
                              color="success"
                              aria-label="Approve"
                              onClick={() => onApprove(row)}
                            >
                              <CheckOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : null}
                        {onRevert && canApprove ? (
                          <Tooltip title="Revert">
                            <IconButton
                              size="small"
                              color="warning"
                              aria-label="Revert"
                              onClick={() => onRevert(row)}
                            >
                              <UndoOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : null}
                        {canEdit ? (
                          <Tooltip title="Edit">
                            <IconButton
                              size="small"
                              color="primary"
                              aria-label="Edit"
                              onClick={() => onEdit?.(row)}
                            >
                              <EditOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : null}
                        {onDelete ? (
                          <Tooltip title="Delete">
                            <IconButton
                              size="small"
                              color="error"
                              aria-label="Delete"
                              onClick={() => onDelete(row)}
                            >
                              <DeleteOutlined fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        ) : null}
                      </Stack>
                    </TableCell>
                  ) : null}
                </TableRow>
              );
            })}
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnCount}>
                  <Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                    No records match this search.
                  </Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}
