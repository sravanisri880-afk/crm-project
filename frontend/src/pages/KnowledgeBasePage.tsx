import MenuBookOutlined from '@mui/icons-material/MenuBookOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { KB_ARTICLES } from '../data/mockData';

export function KnowledgeBasePage() {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(KB_ARTICLES[0]?.id ?? '');
  const articles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) {
      return KB_ARTICLES;
    }
    return KB_ARTICLES.filter(
      (article) =>
        article.title.toLowerCase().includes(needle) ||
        article.category.toLowerCase().includes(needle) ||
        article.body.toLowerCase().includes(needle),
    );
  }, [query]);
  const selected = articles.find((article) => article.id === selectedId) ?? articles[0];

  return (
    <Box>
      <PageHeader
        title="Knowledge base"
        subtitle="Reusable answers for support agents and employees."
        icon={MenuBookOutlined}
        iconColor="#2563eb"
      />
      <TextField
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search articles"
        fullWidth
        sx={{ mb: 2 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchOutlined color="action" />
              </InputAdornment>
            ),
          },
        }}
      />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          {articles.map((article) => (
            <Card key={article.id} variant="outlined" sx={{ mb: 1 }}>
              <CardActionArea onClick={() => setSelectedId(article.id)}>
                <CardContent>
                  <Typography sx={{ fontWeight: 600 }}>{article.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {article.category} · {article.views} views
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          {selected ? (
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h5">{selected.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {selected.category} · Updated {selected.updated}
                </Typography>
                <Typography>{selected.body}</Typography>
              </CardContent>
            </Card>
          ) : (
            <Typography color="text.secondary">No articles match this search.</Typography>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
