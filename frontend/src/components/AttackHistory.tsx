import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Stack,
  Divider,
  TextField,
  InputAdornment,
  Tabs,
  Tab,
  Tooltip,
  LinearProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { apiService } from '../services/apiService';

type AttackRow = {
  attack_id: string;
  attack_type: string;
  target_host: string;
  target_port: number;
  status: string;
  start_time: string;
  end_time?: string;
  duration?: number;
  results?: any;
  lite_summary?: {
    total_requests?: number;
    total_packets?: number;
    success_rate?: number;
    avg_response_time?: number;
    status_codes?: Record<string, number>;
    throughput?: number;
    error_rate?: number;
  };
};

function formatDuration(seconds?: number): string {
  if (!seconds || seconds <= 0) return '—';
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function LiteReport({ row }: { row: AttackRow }) {
  const summary = row?.lite_summary || row?.results?.summary || row?.results?.final_stats || {};
  const statusCodes = summary.status_codes || row?.results?.status_codes || row?.results?.final_stats?.status_codes || row?.results?.results?.status_codes || {};
  const finalStats = row?.results?.final_stats || {};
  const toNumber = (val: any): number => {
    if (val === null || val === undefined) return NaN;
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
      const parsed = parseFloat(val);
      return isNaN(parsed) ? NaN : parsed;
    }
    return NaN;
  };
  const totalRequests = toNumber(summary.total_requests) || toNumber(finalStats.requests_sent) || toNumber(row?.results?.requests_sent) || 0;
  const totalPackets = toNumber(summary.total_packets) || toNumber(finalStats.packets_sent) || toNumber(row?.results?.packets_sent) || 0;
  let successRate = toNumber(summary.success_rate);
  if (isNaN(successRate)) successRate = toNumber(row?.results?.success_rate);
  if (isNaN(successRate)) successRate = 0;
  // Improve TCP SYN Flood success calculation if not present
  if ((isNaN(successRate) || successRate === 0) && row.attack_type === 'tcp_syn_flood') {
    const failedFromStats = toNumber(finalStats.failed_requests) || toNumber(row?.results?.failed_requests) || 0;
    const failedFromErrors = Array.isArray(finalStats.errors) ? finalStats.errors.length : 0;
    const failed = failedFromStats || failedFromErrors || 0;
    const denom = totalPackets || totalRequests || 0;
    if (denom > 0) successRate = Math.max(0, ((denom - failed) / denom) * 100);
  }
  const avgRt = toNumber(summary.avg_response_time) || toNumber(row?.results?.avg_response_time) || toNumber(finalStats.avg_response_time) || 0;
  const throughput = toNumber(summary.throughput) || toNumber(finalStats.requests_per_second) || 0;
  const errorRate = toNumber(summary.error_rate) || toNumber(finalStats.error_rate) || 0;

  // Build a concise server response summary focusing on HTTP and TCP
  const topStatuses = Object.entries(statusCodes)
    .map(([code, count]) => ({ code, count: Number(count) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <Stack direction="row" spacing={2} sx={{ flexWrap: 'wrap' }}>
      <Chip label={`Type: ${row.attack_type}`} size="small" color="default" />
      <Chip label={`Target: ${row.target_host}:${row.target_port || 80}`} size="small" />
      <Chip label={`Duration: ${formatDuration(row.duration)}`} size="small" />
      {totalRequests > 0 && <Chip label={`Requests: ${totalRequests}`} size="small" color="primary" />}
      {totalPackets > 0 && <Chip label={`Packets: ${totalPackets}`} size="small" color="primary" />}
      <Chip label={`Success: ${Math.round(successRate)}%`} size="small" color={successRate > 70 ? 'success' : successRate > 30 ? 'warning' : 'error'} />
      {avgRt > 0 && <Chip label={`Avg RT: ${avgRt.toFixed(0)}ms`} size="small" />}
      {throughput > 0 && <Chip label={`Throughput: ${throughput.toFixed(1)}/s`} size="small" />}
      {errorRate >= 0 && <Chip label={`Errors: ${errorRate.toFixed(1)}%`} size="small" variant="outlined" />}
      {topStatuses.length > 0 && (
        <Tooltip title="Top HTTP status codes received from server">
          <Chip label={`Status: ${topStatuses.map(s => `${s.code}×${s.count}`).join(', ')}`} size="small" variant="outlined" />
        </Tooltip>
      )}
    </Stack>
  );
}

const AttackHistory: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<AttackRow[]>([]);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState<'all' | 'http_flood' | 'tcp_syn_flood'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogData, setDialogData] = useState<any>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      console.log('Fetching attack history...');
      const res = await apiService.getAttackHistory();
      console.log('Attack history response:', res);
      if (res.success && Array.isArray(res.data)) {
        console.log('Setting attack rows:', res.data.length, 'attacks');
        setRows(res.data as AttackRow[]);
      } else {
        console.log('Invalid response format:', res);
      }
    } catch (e) {
      console.error('Error fetching attack history:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const ql = q.trim().toLowerCase();
    return rows
      .filter(r => tab === 'all' || r.attack_type === tab)
      .filter(r => {
        if (!ql) return true;
        return (
          r.attack_id?.toLowerCase().includes(ql) ||
          r.attack_type?.toLowerCase().includes(ql) ||
          r.target_host?.toLowerCase().includes(ql) ||
          (r.status || '').toLowerCase().includes(ql)
        );
      });
  }, [rows, q, tab]);

  return (
    <>
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>
        Attack History
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mb: 2, alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="Search by id, host, status..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          aria-label="attack type filter"
          sx={{ minHeight: 36, '& .MuiTab-root': { minHeight: 36 } }}
        >
          <Tab label="All" value="all" />
          <Tab label="HTTP Flood" value="http_flood" />
          <Tab label="TCP SYN Flood" value="tcp_syn_flood" />
        </Tabs>
      </Stack>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      <Stack spacing={2}>
        {filtered.map((row) => (
          <Card key={row.attack_id} variant="outlined">
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  {row.attack_id}
                </Typography>
                <Chip
                  label={row.status || 'unknown'}
                  size="small"
                  color={row.status === 'completed' ? 'success' : row.status === 'running' ? 'info' : 'default'}
                />
              </Stack>

              <LiteReport row={row} />

              <Divider sx={{ my: 1.5 }} />
              <Stack direction="row" spacing={2} alignItems="center">
                <Chip label={`Started: ${row.start_time || '—'}`} size="small" variant="outlined" />
                {row.end_time && <Chip label={`Ended: ${row.end_time}`} size="small" variant="outlined" />}
                <Box sx={{ flexGrow: 1 }} />
                <Button
                  size="small"
                  variant="outlined"
                  onClick={async () => {
                    try {
                      const res = await apiService.getAttackAnalyzeReport(row.attack_id);
                      if (res.success) {
                        setDialogData(res.data);
                        setDialogOpen(true);
                      }
                    } catch (e) {}
                  }}
                >
                  Analyze Report
                </Button>
                <Button
                  size="small"
                  variant="contained"
                  disabled={downloadingId === row.attack_id}
                  onClick={async () => {
                    try {
                      setDownloadingId(row.attack_id);
                      const blob = await apiService.downloadAttackReport(row.attack_id, 'json');
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `attack_report_${row.attack_id.replace(/\s+/g, '_')}.json`;
                      document.body.appendChild(a);
                      a.click();
                      a.remove();
                      window.URL.revokeObjectURL(url);
                    } catch (e) {
                    } finally {
                      setDownloadingId(null);
                    }
                  }}
                >
                  {downloadingId === row.attack_id ? 'Downloading…' : 'Download Report'}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        ))}

        {!loading && filtered.length === 0 && (
          <Box sx={{ textAlign: 'center', color: 'text.secondary', py: 6 }}>
            <Typography variant="body2">No attacks found.</Typography>
          </Box>
        )}
      </Stack>
    </Box>
    <AnalyzeDialog open={dialogOpen} onClose={() => setDialogOpen(false)} data={dialogData} />
    </>
  );
};

const JsonPreview: React.FC<{ data: any }> = ({ data }) => {
  try {
    const text = JSON.stringify(data, null, 2);
    return (
      <Box component="pre" sx={{ m: 0, fontFamily: 'monospace', fontSize: 12, whiteSpace: 'pre-wrap' }}>
        {text}
      </Box>
    );
  } catch {
    return <Typography variant="body2">Unable to render report.</Typography>;
  }
};

const AnalyzeDialog: React.FC<{ open: boolean; onClose: () => void; data: any }>
  = ({ open, onClose, data }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Attack Analyze Report</DialogTitle>
      <DialogContent dividers>
        {data ? (
          <Stack spacing={2}>
            <Typography variant="subtitle2">Attack</Typography>
            <JsonPreview data={data.attack_info || {}} />
            <Typography variant="subtitle2">Results</Typography>
            <JsonPreview data={data.results || {}} />
            <Typography variant="caption" color="text.secondary">
              Generated at: {data.generated_at}
            </Typography>
          </Stack>
        ) : (
          <Typography variant="body2">No data.</Typography>
        )}
      </DialogContent>
    </Dialog>
  );
};


export default AttackHistory;


