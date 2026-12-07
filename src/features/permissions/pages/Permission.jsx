import { useEffect, useMemo, useState } from "react";
import {
  Alert, Avatar, Box, Button, Chip, CircularProgress,
  FormControl, InputAdornment, InputLabel, MenuItem,
  Paper, Select, Stack, Table, TableBody, TableCell,
  TableContainer, TableHead, TablePagination, TableRow,
  TextField, Typography,
} from "@mui/material";

import SearchRoundedIcon  from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import VpnKeyRoundedIcon  from "@mui/icons-material/VpnKeyRounded";

import { getPermissions } from "../api/permissionsApi";

const COLOR = "#2563eb";

const ACTION_COLOR = {
  view:   { bg: "#eff6ff", text: "#2563eb" },
  create: { bg: "#f0fdf4", text: "#16a34a" },
  update: { bg: "#fefce8", text: "#ca8a04" },
  delete: { bg: "#fef2f2", text: "#dc2626" },
};

export default function Permissions() {
  const [permissions, setPermissions] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState("");
  const [search,      setSearch]      = useState("");
  const [module,      setModule]      = useState("all");
  const [page,        setPage]        = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  /* ── fetch ── */
  const fetchPermissions = async (mod) => {
    setLoading(true); setError("");
    try {
      const params = mod && mod !== "all" ? { module_code: mod } : {};
      const res    = await getPermissions(params);
      const data   =
        res.data?.data?.results ??
        res.data?.data          ??
        res.data?.results       ??
        res.data                ??
        [];
      setPermissions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.error?.message ?? "Failed to load permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPermissions(module); }, [module]);

  /* ── unique module list for filter dropdown ── */
  const modules = useMemo(() => {
    const s = new Set(permissions.map((p) => p.module_code).filter(Boolean));
    return [...s].sort();
  }, [permissions]);

  /* ── search filter ── */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return permissions;
    return permissions.filter((p) =>
      [p.id, p.permission_name, p.module_code, p.action]
        .some((v) => String(v ?? "").toLowerCase().includes(q))
    );
  }, [permissions, search]);

  const paginated = useMemo(() => {
    const s = page * rowsPerPage;
    return filtered.slice(s, s + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  if (loading) return <Box display="flex" justifyContent="center" mt={8}><CircularProgress /></Box>;

  return (
    <Box>
      {/* ── Header ── */}
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" alignItems={{ sm: "center" }} mb={3}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Avatar variant="rounded" sx={{ bgcolor: "#eff6ff", color: COLOR, width: 44, height: 44, borderRadius: 2 }}>
            <VpnKeyRoundedIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700} color="#0f172a">Permission Master</Typography>
            <Typography fontSize={13} color="#94a3b8">{filtered.length} permission{filtered.length !== 1 ? "s" : ""}</Typography>
          </Box>
        </Stack>
        <Button variant="outlined" size="small" startIcon={<RefreshRoundedIcon />}
          onClick={() => fetchPermissions(module)}
          sx={{ textTransform: "none", borderColor: "#e2e8f0", color: "#64748b", borderRadius: 2, mt: { xs: 2, sm: 0 } }}>
          Refresh
        </Button>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}

      {/* ── Filters ── */}
      <Paper variant="outlined" sx={{ p: 1.5, mb: 2, borderRadius: 2, borderColor: "#e2e8f0" }}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField fullWidth size="small" placeholder="Search by name, module or action…"
            value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon sx={{ color: "#94a3b8" }} /></InputAdornment> }}
            sx={{ "& fieldset": { border: "none" } }} />
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Module</InputLabel>
            <Select value={module} label="Module" onChange={(e) => { setModule(e.target.value); setPage(0); }}>
              <MenuItem value="all">All Modules</MenuItem>
              {modules.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </Select>
          </FormControl>
        </Stack>
      </Paper>

      {/* ── Table ── */}
      <Paper variant="outlined" sx={{ borderRadius: 2, borderColor: "#e2e8f0", overflow: "hidden" }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {["ID", "Permission Name", "Module", "Action"].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, fontSize: 12, color: "#64748b", borderColor: "#f1f5f9" }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} align="center" sx={{ py: 5, color: "#94a3b8" }}>
                    {search ? "No matching permissions." : "No permissions found. Add permissions via the backend."}
                  </TableCell>
                </TableRow>
              ) : paginated.map((p) => {
                const ac = ACTION_COLOR[p.action] ?? { bg: "#f8fafc", text: "#475569" };
                return (
                  <TableRow key={p.id} hover sx={{ "& td": { borderColor: "#f1f5f9", fontSize: 13 } }}>
                    <TableCell sx={{ color: "#64748b", fontWeight: 600 }}>{p.id}</TableCell>
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.2}>
                        <Avatar sx={{ width: 30, height: 30, fontSize: 11, fontWeight: 700, bgcolor: "#eff6ff", color: COLOR }}>
                          {p.permission_name?.charAt(0).toUpperCase()}
                        </Avatar>
                        <Typography fontSize={13} fontWeight={600} color="#0f172a">{p.permission_name}</Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Chip label={p.module_code} size="small"
                        sx={{ fontSize: 11, fontWeight: 600, fontFamily: "monospace", bgcolor: "#f1f5f9", color: "#475569" }} />
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: "inline-flex", px: 1.2, py: 0.4, borderRadius: 1.5, bgcolor: ac.bg }}>
                        <Typography fontSize={11.5} fontWeight={700} color={ac.text} textTransform="capitalize">
                          {p.action}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination component="div" count={filtered.length}
          page={Math.min(page, Math.max(0, Math.ceil(filtered.length / rowsPerPage) - 1))}
          onPageChange={(_, p) => setPage(p)} rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25]} sx={{ borderTop: "1px solid #f1f5f9" }} />
      </Paper>
    </Box>
  );
}
