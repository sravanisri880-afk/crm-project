import ChatOutlined from '@mui/icons-material/ChatOutlined';
import CodeOutlined from '@mui/icons-material/CodeOutlined';
import ExtensionOutlined from '@mui/icons-material/ExtensionOutlined';
import KeyOutlined from '@mui/icons-material/KeyOutlined';
import MailOutlined from '@mui/icons-material/MailOutlined';
import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useEffect, useState, type ComponentType } from 'react';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import { Link as RouterLink } from 'react-router-dom';
import { ModuleGlyph } from '../components/common/ModuleIcons';
import { PageHeader } from '../components/common/PageHeader';
import { INTEGRATIONS } from '../data/mockData';
import { listIntegrationsRequest } from '../services/adminApi';
import type { IntegrationItem } from '../types/admin';
import { isDemoSession } from '../utils/sessionPrefs';

const INTEGRATION_ICONS: Record<string, { icon: ComponentType<SvgIconProps>; color: string }> = {
  Mattermost: { icon: ChatOutlined, color: '#0058cc' },
  'GitLab CE': { icon: CodeOutlined, color: '#fc6d26' },
  BookStack: { icon: MenuBookOutlined, color: '#0284c7' },
  Vaultwarden: { icon: KeyOutlined, color: '#175ddc' },
  'Email (SMTP)': { icon: MailOutlined, color: '#0d47a1' },
};

export function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<IntegrationItem[]>([]);
  const [loading, setLoading] = useState(!isDemoSession());

  useEffect(() => {
    if (isDemoSession()) {
      return;
    }
    let cancelled = false;
    void listIntegrationsRequest()
      .then((result) => {
        if (!cancelled) {
          setIntegrations(result.integrations);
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

  const rows = integrations.length > 0
    ? integrations
    : INTEGRATIONS.map((item, index) => ({
        id: `demo-${index}`,
        integrationCode: `DEMO-${index}`,
        name: item.name,
        description: item.description,
        url: item.url,
        status: item.status,
        createdAt: '',
        updatedAt: '',
      }));

  return (
    <Box>
      <PageHeader
        title="Integrations"
        subtitle="Connect email delivery, chat, source control, documentation, and the password vault."
        icon={ExtensionOutlined}
        iconColor="#64748b"
      />
      <Grid container spacing={2}>
        {rows.map((item) => {
          const visual = INTEGRATION_ICONS[item.name] ?? {
            icon: ExtensionOutlined,
            color: '#64748b',
          };
          return (
            <Grid key={item.name} size={{ xs: 12, sm: 6, md: 3 }}>
              <Card
                variant="outlined"
                sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                    <ModuleGlyph icon={visual.icon} color={visual.color} size={40} />
                    <Typography variant="h6">{item.name}</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {item.description}
                  </Typography>
                  <Chip
                    size="small"
                    label={item.status}
                    color={item.status === 'Connected' ? 'success' : 'default'}
                    variant="outlined"
                  />
                </CardContent>
                <CardActions>
                  {item.url.startsWith('/') ? (
                    <Button component={RouterLink} to={item.url}>
                      Open
                    </Button>
                  ) : (
                    <Button href={item.url} target="_blank" rel="noreferrer">
                      Open
                    </Button>
                  )}
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      {loading ? <Typography>Loading integrations...</Typography> : null}
    </Box>
  );
}
