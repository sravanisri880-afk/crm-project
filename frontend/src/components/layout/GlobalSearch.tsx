import Autocomplete from '@mui/material/Autocomplete';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useNavigate } from 'react-router-dom';
import { SEARCH_INDEX } from '../../data/mockData';

interface GlobalSearchProps {
  open: boolean;
  onClose: () => void;
}

export function GlobalSearch({ open, onClose }: GlobalSearchProps) {
  const navigate = useNavigate();

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Search</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Search leads, customers, projects, tickets, invoices, and knowledge articles.
        </Typography>
        <Autocomplete
          options={SEARCH_INDEX}
          getOptionLabel={(option) => `${option.title} · ${option.subtitle}`}
          onChange={(_, value) => {
            if (value) {
              void navigate(value.path);
              onClose();
            }
          }}
          renderInput={(params) => (
            <TextField {...params} autoFocus placeholder="Type a name, ID, or topic" />
          )}
        />
      </DialogContent>
    </Dialog>
  );
}
