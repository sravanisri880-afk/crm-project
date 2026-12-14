import SecurityOutlined from '@mui/icons-material/SecurityOutlined';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useEffect, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import {
  isAppRole,
  ROLE_GROUPS,
  ROLE_LABELS,
  type AppRoleName,
} from '../constants/roles';
import { COMPANY_EMPLOYEES } from '../data/companyEmployees';
import { listRolesRequest } from '../services/adminApi';
import type { RoleDefinition } from '../types/admin';
import { isDemoSession } from '../utils/sessionPrefs';

const GROUP_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  crm: 'CRM / Sales',
  pm: 'Projects',
  hr: 'HR & Payroll',
  finance: 'Finance',
  helpdesk: 'Helpdesk',
  assets: 'Assets',
  documents: 'Documents',
  reports: 'Reports',
  admin: 'Administration',
  me: 'My workspace',
  portal: 'Client portal',
};

export function RolesPage() {
  const roles = Object.keys(ROLE_LABELS) as AppRoleName[];
  const [liveRoles, setLiveRoles] = useState<RoleDefinition[]>([]);
  const [loading, setLoading] = useState(!isDemoSession());

  useEffect(() => {
    if (isDemoSession()) {
      return;
    }
    let cancelled = false;
    void listRolesRequest()
      .then((result) => {
        if (!cancelled) {
          setLiveRoles(result.roles);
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

  const roleRows = liveRoles.length > 0
    ? liveRoles
    : roles.map((role) => ({
        role,
        modules: ROLE_GROUPS[role].map((module) => ({
          module,
          canRead: true,
          canWrite: false,
        })),
      }));

  return (
    <Box>
      <PageHeader
        title="Roles & permissions"
        subtitle="System roles mapped to your designations. CEO has full access; Team Lead owns projects; HR, Sales, SOC, and engineers see their modules."
        icon={SecurityOutlined}
        iconColor="#64748b"
      />
      <Paper variant="outlined" sx={{ mb: 3 }}>
        <Typography variant="subtitle1" sx={{ px: 2, pt: 2, fontWeight: 600 }}>
          Company people → role
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Employee</TableCell>
              <TableCell>Designation</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>CRM role</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {COMPANY_EMPLOYEES.map((employee) => (
              <TableRow key={employee.id}>
                <TableCell>{employee.name}</TableCell>
                <TableCell>{employee.designation}</TableCell>
                <TableCell>{employee.phone}</TableCell>
                <TableCell>
                  <Chip size="small" label={employee.roleLabel} variant="outlined" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
      <Paper variant="outlined">
        <Typography variant="subtitle1" sx={{ px: 2, pt: 2, fontWeight: 600 }}>
          Module access by role
        </Typography>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Role</TableCell>
              <TableCell>Modules</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {roleRows.map(({ role, modules }) => (
              <TableRow key={role}>
                <TableCell>
                  <Typography sx={{ fontWeight: 600 }}>
                    {isAppRole(role) ? ROLE_LABELS[role] : role}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {role}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Stack direction="row" sx={{ gap: 0.75, flexWrap: 'wrap' }}>
                    {modules.filter((item) => item.canRead).map((item) => (
                      <Chip
                        key={item.module}
                        size="small"
                        label={GROUP_LABELS[item.module] ?? item.module}
                      />
                    ))}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {loading ? <Typography sx={{ p: 2 }}>Loading roles...</Typography> : null}
      </Paper>
    </Box>
  );
}
