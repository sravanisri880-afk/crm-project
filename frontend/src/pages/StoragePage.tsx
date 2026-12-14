import CloudOutlined from '@mui/icons-material/CloudOutlined';
import DescriptionOutlined from '@mui/icons-material/DescriptionOutlined';
import FolderOutlined from '@mui/icons-material/FolderOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { ModuleGlyph } from '../components/common/ModuleIcons';
import { PageHeader } from '../components/common/PageHeader';
import { MOCK_FILES } from '../data/mockData';

export function StoragePage() {
  return (
    <Box>
      <PageHeader
        title="File storage"
        subtitle="Contracts, policies, and proposals in a shared workspace."
        icon={CloudOutlined}
        iconColor="#0891b2"
      />
      <Grid container spacing={2}>
        {MOCK_FILES.map((file) => (
          <Grid key={file.id} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                  <ModuleGlyph icon={DescriptionOutlined} color="#0d47a1" size={40} />
                  <Box>
                    <Typography sx={{ fontWeight: 600 }}>{file.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      <FolderOutlined sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
                      {file.folder} · {file.size} · {file.modified}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
