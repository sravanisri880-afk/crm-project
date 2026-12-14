import AccountBalanceOutlined from '@mui/icons-material/AccountBalanceOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../components/common/PageHeader';
import { CHART_OF_ACCOUNTS, type AccountNode } from '../data/mockData';
import { listChartAccountsRequest } from '../services/chartAccountsApi';
import { isDemoSession } from '../utils/sessionPrefs';

function AccountBranch({ nodes, depth = 0 }: { nodes: AccountNode[]; depth?: number }) {
  return (
    <List disablePadding>
      {nodes.map((node) => (
        <Box key={node.code}>
          <ListItem sx={{ pl: 2 + depth * 3 }}>
            <ListItemText
              primary={`${node.code} · ${node.name}`}
              secondary={node.type}
              slotProps={{
                primary: { sx: { fontWeight: node.children ? 700 : 500 } },
              }}
            />
          </ListItem>
          {node.children ? <AccountBranch nodes={node.children} depth={depth + 1} /> : null}
        </Box>
      ))}
    </List>
  );
}

export function ChartOfAccountsPage() {
  const [accounts, setAccounts] = useState<AccountNode[]>(CHART_OF_ACCOUNTS);
  const [loading, setLoading] = useState(!isDemoSession());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoSession()) {
      return;
    }
    let cancelled = false;
    void listChartAccountsRequest()
      .then((result) => {
        if (cancelled) {
          return;
        }
        const byId = new Map(
          result.accounts.map((account) => [
            account.id,
            {
              code: account.code,
              name: account.name,
              type: account.type,
              children: [] as AccountNode[],
            } satisfies AccountNode,
          ]),
        );
        const roots: AccountNode[] = [];
        result.accounts.forEach((account) => {
          const node = byId.get(account.id);
          if (!node) {
            return;
          }
          if (account.parentId) {
            byId.get(account.parentId)?.children?.push(node);
          } else {
            roots.push(node);
          }
        });
        setAccounts(roots);
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(caught instanceof Error ? caught.message : 'Could not load chart of accounts');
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

  const accountCount = useMemo(
    () => {
      function count(nodes: AccountNode[]): number {
        return nodes.reduce(
          (total, node) => total + 1 + count(node.children ?? []),
          0,
        );
      }
      return count(accounts);
    },
    [accounts],
  );

  return (
    <Box>
      <PageHeader
        title="Chart of accounts"
        subtitle="Ledger structure for assets, liabilities, income, and expenses."
        icon={AccountBalanceOutlined}
        iconColor="#d97706"
      />
      {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      ) : null}
      <Paper variant="outlined">
        <Typography variant="subtitle2" sx={{ px: 2, pt: 2 }}>
          Company ledger
        </Typography>
        {accountCount === 0 ? (
          <Typography color="text.secondary" sx={{ px: 2, pb: 2 }}>
            No chart accounts have been created.
          </Typography>
        ) : (
          <AccountBranch nodes={accounts} />
        )}
      </Paper>
    </Box>
  );
}
