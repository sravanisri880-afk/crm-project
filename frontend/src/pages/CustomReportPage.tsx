import DashboardCustomizeOutlined from '@mui/icons-material/DashboardCustomizeOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import type { TableRow } from '../data/mockData';
import { MODULES } from '../data/moduleRegistry';
import { getApiErrorMessage } from '../services/leadsApi';
import { getCustomReportPreview } from '../services/customReportsApi';
import type { CustomReportModule } from '../types/customReport';

const REPORTABLE = [
  'leads',
  'opportunities',
  'projects',
  'tickets',
  'invoices',
  'employees',
] as const satisfies readonly CustomReportModule[];

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const FILTER_DEBOUNCE_MS = 300;

function toTableRows(rows: Array<Record<string, string | number | boolean | null>>): TableRow[] {
  return rows.map((row, index) => {
    const mapped: TableRow = {
      id: String(row.id ?? `row-${index}`),
    };
    for (const [key, value] of Object.entries(row)) {
      if (key === 'id') {
        continue;
      }
      if (value === null || value === undefined) {
        mapped[key] = '';
      } else if (typeof value === 'boolean') {
        mapped[key] = value ? 'true' : 'false';
      } else {
        mapped[key] = value;
      }
    }
    return mapped;
  });
}

export function CustomReportPage() {
  const [moduleId, setModuleId] = useState<CustomReportModule>('leads');
  const [filter, setFilter] = useState('');
  const [debouncedFilter, setDebouncedFilter] = useState('');
  const [page, setPage] = useState(DEFAULT_PAGE);
  const [rows, setRows] = useState<TableRow[]>([]);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(DEFAULT_LIMIT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const module = MODULES[moduleId];

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedFilter(filter.trim());
    }, FILTER_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [filter]);

  useEffect(() => {
    let cancelled = false;

    async function loadPreview() {
      setLoading(true);
      setError(null);
      try {
        const result = await getCustomReportPreview({
          module: moduleId,
          ...(debouncedFilter ? { contains: debouncedFilter } : {}),
          page,
          limit: DEFAULT_LIMIT,
        });
        if (cancelled) {
          return;
        }
        setRows(toTableRows(result.rows));
        setTotal(result.total);
        setLimit(result.limit);
      } catch (caught: unknown) {
        if (!cancelled) {
          setRows([]);
          setTotal(0);
          setError(getApiErrorMessage(caught, 'Could not load custom report preview'));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadPreview();
    return () => {
      cancelled = true;
    };
  }, [moduleId, debouncedFilter, page]);

  const totalPages = Math.max(1, Math.ceil(total / Math.max(limit, 1)));

  return (
    <Box>
      <PageHeader
        title="Custom reports"
        subtitle="Choose a module, apply a filter, and preview the result set."
        icon={DashboardCustomizeOutlined}
        iconColor="#db2777"
      />
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel id="module-label">Module</InputLabel>
            <Select
              labelId="module-label"
              label="Module"
              value={moduleId}
              onChange={(event) => {
                setModuleId(event.target.value as CustomReportModule);
                setFilter('');
                setDebouncedFilter('');
                setPage(DEFAULT_PAGE);
                setRows([]);
              }}
            >
              {REPORTABLE.map((id) => (
                <MenuItem key={id} value={id}>
                  {MODULES[id].title}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Contains"
            value={filter}
            onChange={(event) => {
              setFilter(event.target.value);
              setPage(DEFAULT_PAGE);
            }}
            fullWidth
          />
          <Button variant="contained" sx={{ whiteSpace: 'nowrap' }} disabled>
            Export CSV
          </Button>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Preview loads live data for the selected module only. Export CSV stays on the client and is
          not available from this screen yet.
        </Typography>
      </Paper>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <DataTable
            columns={module.columns}
            rows={rows}
            searchPlaceholder={`Refine ${module.title.toLowerCase()} results`}
          />
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ mt: 2, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}
          >
            <Typography variant="body2" color="text.secondary">
              {total === 0
                ? 'No records for this module.'
                : `Showing page ${page} of ${totalPages} (${total} total)`}
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                size="small"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outlined"
                size="small"
                disabled={page >= totalPages || loading || total === 0}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </Stack>
          </Stack>
        </>
      )}
    </Box>
  );
}
