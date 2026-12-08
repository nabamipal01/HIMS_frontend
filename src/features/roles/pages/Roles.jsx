
import { useEffect, useMemo, useState } from "react";

import RoleUsers from "../../users/pages/RoleUsers";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";

import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";

import {
  getRoles,
  createRole,
  updateRole,
  updateRoleStatus,
  getRolePermissions,
  setRolePermissions,
} from "../api/rolesApi";

import { getPermissions } from "../../permissions/api/permissionsApi";

const COLOR = "#7c3aed";

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Create dialog
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState({
    role_name: "",
    role_code: "",
  });

  // Edit dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({ role_name: "" });

  // Permissions dialog
  const [permOpen, setPermOpen] = useState(false);
  const [permLoading, setPermLoading] = useState(false);
  const [permSaving, setPermSaving] = useState(false);
  const [permTarget, setPermTarget] = useState(null);
  const [allPerms, setAllPerms] = useState([]);
  const [assigned, setAssigned] = useState([]);

  const [selectedRole, setSelectedRole] = useState(null);

  /* Fetch roles */
  const fetchRoles = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await getRoles();

      const data =
        res.data?.data?.results ??
        res.data?.data ??
        res.data?.results ??
        res.data ??
        [];

      setRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to load roles."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  /* Search filter */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return roles;

    return roles.filter((r) =>
      [r.id, r.role_name, r.role_code].some((v) =>
        String(v ?? "").toLowerCase().includes(q)
      )
    );
  }, [roles, search]);

  /* Pagination */
  const paginated = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  /* Create role */
  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setCreating(true);

    try {
      await createRole({
        role_name: createForm.role_name.trim(),
        role_code: createForm.role_code.trim(),
      });

      setSuccess("Role created successfully.");
      setCreateOpen(false);
      setCreateForm({ role_name: "", role_code: "" });

      await fetchRoles();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to create role."
      );
    } finally {
      setCreating(false);
    }
  };

  /* Edit role */
  const openEdit = (role) => {
    setEditTarget(role);
    setEditForm({ role_name: role.role_name });
    setEditOpen(true);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setEditing(true);

    try {
      await updateRole(editTarget.id, {
        role_name: editForm.role_name.trim(),
      });

      setSuccess("Role updated successfully.");
      setEditOpen(false);

      await fetchRoles();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to update role."
      );
    } finally {
      setEditing(false);
    }
  };

  /* Toggle role status */
  const handleToggle = async (id, current) => {
    setActionLoading(id);
    setError("");
    setSuccess("");

    try {
      await updateRoleStatus(id, !current);

      setSuccess(
        `Role ${current ? "deactivated" : "activated"} successfully.`
      );

      await fetchRoles();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        "Failed to update status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* Open permissions dialog */
  const openPermissions = async (role) => {
    setPermTarget(role);
    setPermOpen(true);
    setPermLoading(true);
    setError("");

    try {
      const [permsRes, assignedRes] = await Promise.all([
        getPermissions(),
        getRolePermissions(role.id),
      ]);

      const all =
        permsRes.data?.data?.results ??
        permsRes.data?.data ??
        permsRes.data?.results ??
        [];

      const asgnd =
        assignedRes.data?.data?.permissions ?? [];

      setAllPerms(Array.isArray(all) ? all : []);
      setAssigned(asgnd.map((p) => p.permission_id));
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        "Failed to load permissions."
      );
      setPermOpen(false);
    } finally {
      setPermLoading(false);
    }
  };

  /* Toggle permission */
  const togglePerm = (id) => {
    setAssigned((prev) =>
      prev.includes(id)
        ? prev.filter((p) => p !== id)
        : [...prev, id]
    );
  };

  /* Save permissions */
  const handleSavePerms = async () => {
    setPermSaving(true);
    setError("");
    setSuccess("");

    try {
      await setRolePermissions(permTarget.id, assigned);

      setSuccess("Permissions updated successfully.");
      setPermOpen(false);
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        "Failed to save permissions."
      );
    } finally {
      setPermSaving(false);
    }
  };

  /* Group permissions by module */
  const permsByModule = useMemo(() => {
    return allPerms.reduce((acc, p) => {
      const module = p.module_code || "general";

      if (!acc[module]) {
        acc[module] = [];
      }

      acc[module].push(p);
      return acc;
    }, {});
  }, [allPerms]);

  /* Selected role users */
  if (selectedRole) {
    return (
      <Box>
        <Button
          type="button"
          variant="outlined"
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => {
            setSelectedRole(null);
            setError("");
            setSuccess("");
          }}
          sx={{
            mb: 2,
            textTransform: "none",
            borderRadius: 2,
            borderColor: "#e2e8f0",
            color: "#475569",
            "&:hover": {
              bgcolor: "#f8fafc",
              borderColor: "#0891b2",
            },
          }}
        >
          Back to Roles
        </Button>

        <RoleUsers
          key={selectedRole.id}
          title={`${selectedRole.role_name} Staff`}
          roleFilter={selectedRole.role_code}
          color="#0891b2"
          icon={<ShieldRoundedIcon />}
        />
      </Box>
    );
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Stack
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          gap: 2.5,
          width: "100%",
          mb: 3.5,
          px: { xs: 0, sm: 0.5 },
        }}
      >
        {/* Left: Page title */}
        <Stack
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: 2,
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              width: 54,
              height: 54,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: "16px",
              bgcolor: "#f3efff",
              color: COLOR,
              border: "1px solid #e9e0ff",
            }}
          >
            <ShieldRoundedIcon sx={{ fontSize: 28 }} />
          </Box>

          <Box sx={{ minWidth: 0 }}>
            <Typography
              sx={{
                fontSize: { xs: 23, sm: 27 },
                lineHeight: 1.3,
                fontWeight: 750,
                letterSpacing: "-0.8px",
                color: "#111827",
              }}
            >
              Role Management
            </Typography>

            <Typography
              sx={{
                mt: 0.6,
                fontSize: 13.5,
                color: "#64748b",
                lineHeight: 1.6,
              }}
            >
              Manage roles, access levels and permissions
            </Typography>
          </Box>
        </Stack>

        {/* Total roles */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            alignSelf: { xs: "stretch", sm: "center" },
            minWidth: { sm: 190 },
            px: 2.25,
            py: 1.75,
            borderRadius: "14px",
            bgcolor: "#ffffff",
            border: "1px solid #e9e5f5",
            boxShadow: "0 2px 8px rgba(15, 23, 42, 0.03)",
          }}
        >
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: "12px",
              bgcolor: "#f5f3ff",
              color: COLOR,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <ShieldRoundedIcon sx={{ fontSize: 22 }} />
          </Box>

          <Box sx={{ flex: 1 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 700,
                color: "#94a3b8",
                letterSpacing: "0.8px",
                textTransform: "uppercase",
              }}
            >
              Total Roles
            </Typography>

            <Stack direction="row" alignItems="baseline" spacing={1}>
              <Typography
                sx={{
                  mt: 0.25,
                  fontSize: 25,
                  fontWeight: 750,
                  lineHeight: 1.2,
                  color: "#1e1b4b",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {roles.length}
              </Typography>

              <Typography sx={{ fontSize: 12, color: "#94a3b8" }}>
                configured
              </Typography>
            </Stack>
          </Box>
        </Box>
      </Stack>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}

      {success && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccess("")}
        >
          {success}
        </Alert>
      )}

      {/* Search and actions */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        alignItems={{ xs: "stretch", sm: "center" }}
        sx={{ mb: 2 }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by name, code or ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ color: "#94a3b8" }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                bgcolor: "#ffffff",
              },
            }}
          />
        </Box>

        <Button
          variant="outlined"
          size="medium"
          startIcon={<RefreshRoundedIcon />}
          onClick={fetchRoles}
          sx={{
            textTransform: "none",
            borderColor: "#e2e8f0",
            color: "#64748b",
            borderRadius: 2,
            whiteSpace: "nowrap",
            minHeight: 40,
          }}
        >
          Refresh
        </Button>

        <Button
          variant="contained"
          size="medium"
          startIcon={<AddRoundedIcon />}
          onClick={() => {
            setError("");
            setSuccess("");
            setCreateOpen(true);
          }}
          sx={{
            textTransform: "none",
            borderRadius: 2,
            bgcolor: COLOR,
            "&:hover": { bgcolor: "#6d28d9" },
            whiteSpace: "nowrap",
            minHeight: 40,
          }}
        >
          Create Role
        </Button>
      </Stack>

      {/* Roles table */}
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          borderColor: "#e2e8f0",
          overflow: "hidden",
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {["S.No.", "Role Name", "Role Code", "Status", "Actions"].map(
                  (h) => (
                    <TableCell
                      key={h}
                      sx={{
                        fontWeight: 700,
                        fontSize: 12,
                        color: "#64748b",
                        borderColor: "#f1f5f9",
                        py: 2.5,
                      }}
                    >
                      {h}
                    </TableCell>
                  )
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    align="center"
                    sx={{ py: 5, color: "#94a3b8" }}
                  >
                    No roles found.
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((role, index) => (
                  <TableRow
                    key={role.id}
                    hover
                    sx={{
                      "& td": {
                        borderColor: "#f1f5f9",
                        fontSize: 13,
                        py: 1.5,
                      },
                    }}
                  >
                    <TableCell sx={{ color: "#64748b", fontWeight: 600 }}>
                      {page * rowsPerPage + index + 1}
                    </TableCell>

                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.2}>
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            fontSize: 12,
                            fontWeight: 700,
                            bgcolor: "#f5f3ff",
                            color: COLOR,
                          }}
                        >
                          {role.role_name?.charAt(0).toUpperCase()}
                        </Avatar>

                        <Typography
                          fontSize={13}
                          fontWeight={600}
                          color="#0891b2"
                          sx={{
                            cursor: "pointer",
                            "&:hover": {
                              textDecoration: "underline",
                            },
                          }}
                          onClick={() => setSelectedRole(role)}
                        >
                          {role.role_name}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={role.role_code}
                        size="small"
                        sx={{
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: "#f8fafc",
                          color: "#475569",
                          fontFamily: "monospace",
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={role.is_active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: role.is_active ? "#f0fdf4" : "#f1f5f9",
                          color: role.is_active ? "#15803d" : "#64748b",
                          borderRadius: 1.5,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={0.75}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                      >
                        <Tooltip title="Edit role">
                          <IconButton
                            size="small"
                            onClick={() => openEdit(role)}
                            sx={{
                              color: "#64748b",
                              borderRadius: 1.5,
                              "&:hover": {
                                color: COLOR,
                                bgcolor: "#f5f3ff",
                              },
                            }}
                          >
                            <EditRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Button
                          variant="outlined"
                          size="small"
                          disabled={actionLoading === role.id}
                          onClick={() =>
                            handleToggle(role.id, role.is_active)
                          }
                          sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            fontSize: 12,
                            whiteSpace: "nowrap",
                            borderColor: role.is_active
                              ? "#fecaca"
                              : "#bbf7d0",
                            color: role.is_active
                              ? "#dc2626"
                              : "#16a34a",
                            "&:hover": {
                              bgcolor: role.is_active
                                ? "#fef2f2"
                                : "#f0fdf4",
                            },
                          }}
                        >
                          {actionLoading === role.id
                            ? "Updating..."
                            : role.is_active
                              ? "Deactivate"
                              : "Activate"}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          component="div"
          count={filtered.length}
          page={Math.min(
            page,
            Math.max(0, Math.ceil(filtered.length / rowsPerPage) - 1)
          )}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
          sx={{ borderTop: "1px solid #f1f5f9" }}
        />
      </Paper>

      {/* Create role dialog */}
      <Dialog
        open={createOpen}
        onClose={creating ? undefined : () => setCreateOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleCreate}>
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            Create Role

            <IconButton
              onClick={() => setCreateOpen(false)}
              disabled={creating}
              size="small"
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ pt: 2 }}>
            <Stack spacing={2}>
              <TextField
                label="Role Name"
                fullWidth
                required
                size="small"
                placeholder="e.g. Hospital Administrator"
                value={createForm.role_name}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    role_name: e.target.value,
                  }))
                }
              />

              <TextField
                label="Role Code"
                fullWidth
                required
                size="small"
                placeholder="e.g. hospital-admin"
                value={createForm.role_code}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    role_code: e.target.value,
                  }))
                }
                helperText="Lowercase slug, used internally."
              />
            </Stack>
          </DialogContent>

          <Divider />

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setCreateOpen(false)}
              disabled={creating}
              color="inherit"
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={
                creating ||
                !createForm.role_name.trim() ||
                !createForm.role_code.trim()
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: COLOR,
                "&:hover": { bgcolor: "#6d28d9" },
              }}
            >
              {creating ? "Creating…" : "Create Role"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Edit role dialog */}
      <Dialog
        open={editOpen}
        onClose={editing ? undefined : () => setEditOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleEdit}>
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            Edit Role

            <IconButton
              onClick={() => setEditOpen(false)}
              disabled={editing}
              size="small"
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ pt: 2 }}>
            <TextField
              label="Role Name"
              fullWidth
              required
              size="small"
              value={editForm.role_name}
              onChange={(e) =>
                setEditForm((p) => ({
                  ...p,
                  role_name: e.target.value,
                }))
              }
            />
          </DialogContent>

          <Divider />

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setEditOpen(false)}
              disabled={editing}
              color="inherit"
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={editing || !editForm.role_name.trim()}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: COLOR,
                "&:hover": { bgcolor: "#6d28d9" },
              }}
            >
              {editing ? "Saving…" : "Save Changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Permissions dialog */}
      <Dialog
        open={permOpen}
        onClose={permSaving ? undefined : () => setPermOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box>
            <Typography fontWeight={700}>
              Manage Permissions
            </Typography>

            {permTarget && (
              <Typography fontSize={12} color="#94a3b8">
                {permTarget.role_name}
              </Typography>
            )}
          </Box>

          <IconButton
            onClick={() => setPermOpen(false)}
            disabled={permSaving}
            size="small"
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent>
          {permLoading ? (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress size={28} />
            </Box>
          ) : allPerms.length === 0 ? (
            <Typography color="#94a3b8" textAlign="center" py={4}>
              No permissions available in the system yet.
            </Typography>
          ) : (
            Object.entries(permsByModule).map(([module, perms]) => (
              <Box key={module} mb={2}>
                <Typography
                  fontSize={11}
                  fontWeight={700}
                  color="#94a3b8"
                  textTransform="uppercase"
                  letterSpacing={1}
                  mb={1}
                >
                  {module}
                </Typography>

                <Stack
                  sx={{
                    display: "flex",
                    flexDirection: "row",
                    flexWrap: "wrap",
                    gap: 1,
                  }}
                >
                  {perms.map((p) => {
                    const on = assigned.includes(p.id);

                    return (
                      <Chip
                        key={p.id}
                        label={p.permission_name}
                        size="small"
                        onClick={() => togglePerm(p.id)}
                        sx={{
                          cursor: "pointer",
                          fontWeight: on ? 700 : 400,
                          fontSize: 12,
                          bgcolor: on ? "#ede9fe" : "#f8fafc",
                          color: on ? COLOR : "#64748b",
                          border: on
                            ? `1px solid ${COLOR}`
                            : "1px solid #e2e8f0",
                          "&:hover": {
                            bgcolor: on ? "#ddd6fe" : "#f1f5f9",
                          },
                        }}
                      />
                    );
                  })}
                </Stack>
              </Box>
            ))
          )}
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setPermOpen(false)}
            disabled={permSaving}
            color="inherit"
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            disabled={permSaving || permLoading}
            onClick={handleSavePerms}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              bgcolor: COLOR,
              "&:hover": { bgcolor: "#6d28d9" },
            }}
          >
            {permSaving ? "Saving…" : "Save Permissions"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
