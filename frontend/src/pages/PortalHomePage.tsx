import ConfirmationNumberOutlined from '@mui/icons-material/ConfirmationNumberOutlined';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import ReceiptLongOutlined from '@mui/icons-material/ReceiptLongOutlined';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { DataTable } from '../components/common/DataTable';
import { PageHeader } from '../components/common/PageHeader';
import { StatCard } from '../components/common/StatCard';
import { MOCK_PORTAL_PROJECTS, MOCK_PORTAL_TICKETS } from '../data/mockData';

export function PortalHomePage() {
  return (
    <Box>
      <PageHeader
        title="Client portal"
        subtitle="Tickets, invoices, and project status for your organisation."
        icon={HomeOutlined}
        iconColor="#059669"
      />
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Open tickets"
            value="1"
            hint="HD-1042"
            icon={ConfirmationNumberOutlined}
            color="#2563eb"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Outstanding invoices"
            value="₹7.5L"
            hint="Due 5 Sep"
            icon={ReceiptLongOutlined}
            color="#d97706"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <StatCard
            label="Project progress"
            value="62%"
            hint="Helios EHR Phase 2"
            icon={WorkOutlineOutlined}
            color="#7c3aed"
          />
        </Grid>
      </Grid>
      <Typography variant="h6" sx={{ mb: 1 }}>
        Recent tickets
      </Typography>
      <DataTable
        columns={[
          { key: 'id', label: 'ID' },
          { key: 'subject', label: 'Subject' },
          { key: 'status', label: 'Status' },
        ]}
        rows={MOCK_PORTAL_TICKETS}
      />
      <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
        Delivery
      </Typography>
      <DataTable
        columns={[
          { key: 'name', label: 'Project' },
          { key: 'milestone', label: 'Milestone' },
          { key: 'progress', label: 'Progress' },
          { key: 'status', label: 'Status' },
        ]}
        rows={MOCK_PORTAL_PROJECTS}
      />
    </Box>
  );
}
