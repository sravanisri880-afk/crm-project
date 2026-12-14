import AccountTreeOutlined from '@mui/icons-material/AccountTreeOutlined';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { listWorkflowsRequest } from '../services/adminApi';
import type { WorkflowItem } from '../types/admin';
import { isDemoSession } from '../utils/sessionPrefs';

const WORKFLOWS = [
  {
    name: 'Lead qualification',
    steps: ['New lead', 'Owner assigned', 'First contact', 'Qualified / lost'],
  },
  {
    name: 'Leave approval',
    steps: ['Employee submits', 'Manager review', 'HR confirm', 'Calendar updated'],
  },
  {
    name: 'Invoice collection',
    steps: ['Invoice issued', 'Reminder', 'Receipt recorded', 'Closed'],
  },
  {
    name: 'Ticket SLA',
    steps: ['Created', 'Assigned', 'First response', 'Resolved'],
  },
];

export function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([]);
  const [loading, setLoading] = useState(!isDemoSession());

  useEffect(() => {
    if (isDemoSession()) {
      return;
    }
    let cancelled = false;
    void listWorkflowsRequest()
      .then((result) => {
        if (!cancelled) {
          setWorkflows(result.workflows);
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

  const rows = workflows.length > 0
    ? workflows
    : WORKFLOWS.map((workflow, index) => ({
        id: `demo-${index}`,
        workflowCode: `DEMO-${index}`,
        name: workflow.name,
        description: '',
        steps: workflow.steps,
        status: 'ACTIVE',
        createdAt: '',
        updatedAt: '',
      }));

  return (
    <Box>
      <PageHeader
        title="Workflows"
        subtitle="Standard automation paths for sales, HR, finance, and support."
        icon={AccountTreeOutlined}
        iconColor="#7c3aed"
      />
      {rows.map((workflow) => (
        <Paper key={workflow.name} variant="outlined" sx={{ p: 3, mb: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            {workflow.name}
          </Typography>
          <Stepper alternativeLabel>
            {workflow.steps.map((label) => (
              <Step key={label} active>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
            {loading ? <Typography>Loading workflows...</Typography> : null}
          </Stepper>
        </Paper>
      ))}
    </Box>
  );
}
