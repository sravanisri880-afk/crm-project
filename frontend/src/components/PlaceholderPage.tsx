import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface PlaceholderPageProps {
  title: string;
}

export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        {title}
      </Typography>
      <Typography color="text.secondary">
        This module is a placeholder and will be implemented in a later part.
      </Typography>
    </Box>
  );
}
