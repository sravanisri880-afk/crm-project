import ViewKanbanOutlined from '@mui/icons-material/ViewKanbanOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { StatusChip } from '../components/common/StatusChip';
import { MOCK_OPPORTUNITIES } from '../data/mockData';
import {
  getApiErrorMessage,
} from '../services/leadsApi';
import { listOpportunitiesRequest } from '../services/opportunitiesApi';
import type { OpportunityListItem } from '../types/opportunity';
import { isDemoSession } from '../utils/sessionPrefs';

const STAGES = ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'] as const;

export function PipelinePage() {
  const [opportunities, setOpportunities] = useState<OpportunityListItem[]>([]);
  const [loading, setLoading] = useState(!isDemoSession());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoSession()) {
      setOpportunities([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    void listOpportunitiesRequest()
      .then((result) => {
        if (!cancelled) {
          setOpportunities(result.opportunities);
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(getApiErrorMessage(caught, 'Could not load sales pipeline'));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const rows = isDemoSession()
    ? MOCK_OPPORTUNITIES.map((row) => ({
        id: row.id,
        name: row.name,
        customer: row.customer,
        amount: row.amount,
        stage: row.stage,
      }))
    : opportunities.map((row) => ({
        id: row.id,
        name: row.name,
        customer: row.customer,
        amount: row.amount,
        stage: row.stage,
      }));

  return (
    <Box>
      <PageHeader
        title="Sales pipeline"
        subtitle="Drag-free board of open and closed opportunities by stage."
        icon={ViewKanbanOutlined}
        iconColor="#059669"
      />
      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : null}
      <Box sx={{ overflowX: 'auto', pb: 2 }}>
        <Stack direction="row" spacing={2} sx={{ minWidth: 980 }}>
          {STAGES.map((stage) => {
            const cards = rows.filter((row) => row.stage === stage);
            return (
              <Box key={stage} sx={{ width: 220, flexShrink: 0 }}>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  {stage.replaceAll('_', ' ')} · {cards.length}
                </Typography>
                <Stack spacing={1}>
                  {cards.map((row) => (
                    <Card key={row.id} variant="outlined">
                      <CardContent>
                        <Typography sx={{ fontWeight: 600 }}>{row.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {row.customer}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1 }}>
                          {row.amount}
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          <StatusChip value={String(row.stage)} />
                        </Box>
                      </CardContent>
                    </Card>
                  ))}
                </Stack>
              </Box>
            );
          })}
        </Stack>
      </Box>
      {!loading && rows.length === 0 ? (
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid size={{ xs: 12 }}>
            <Typography variant="body2" color="text.secondary">
              No opportunities are available for this pipeline.
            </Typography>
          </Grid>
        </Grid>
      ) : null}
    </Box>
  );
}
