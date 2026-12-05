import { useEffect, useMemo, useState } from "react";
import {
  Alert, Autocomplete, Avatar, Box, Button, Chip, CircularProgress,
  Dialog, DialogActions, DialogContent, DialogTitle, Divider,
  IconButton, InputAdornment, Paper, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TablePagination, TableRow,
  TextField, Tooltip, Typography,
} from "@mui/material";

import AddRoundedIcon        from "@mui/icons-material/AddRounded";
import CloseRoundedIcon      from "@mui/icons-material/CloseRounded";
import SearchRoundedIcon     from "@mui/icons-material/SearchRounded";
import RefreshRoundedIcon    from "@mui/icons-material/RefreshRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon       from "@mui/icons-material/EditRounded";

import { getUsers, updateUser, updateUserStatus, assignUserRoles } from "../../APIs/users";
import { getRoles } from "../../APIs/roles";

/**
 * Generic role-based user page.
 *
 * Props:
 *   title      — page heading, e.g. "Reception / Front Desk"
 *   roleFilter — role_code or role_name string to filter users by
 *   icon       — MUI icon element shown next to the title
 *   color      — accent colour
 */
export default function RoleUsers({
  title,
  roleFilter,
  icon,
  color = "#2563eb",
}) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Assign-user-to-role dialog
  const [dialogOpen,   setDialogOpen]   = useState(false);
  const [submitting,   setSubmitting]   = useState(false);
  const [allUsers,     setAllUsers]     = useState([]);
  const [roleId,       setRoleId]       = useState(null);
  const [selectedUser, setSelectedUser] = useState(null); // user picked in dropdown

  // View user dialog
  const [viewOpen, setViewOpen] = useState(false);
  const [viewUser, setViewUser] = useState(null);

  // Update user dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editForm, setEditForm] = useState({
    full_name: "",
    email: "",
  });

  const bg = `${color}18`;

  /* ── Fetch users ── */
  const fetchUsers = async (showMessage = false) => {
    setLoading(true);
    setError("");

    try {
      const res = await getUsers();

      const data =
        res.data?.data?.results ??
        res.data?.data?.users ??
        res.data?.data ??
        res.data?.results ??
        res.data ??
        [];

      setUsers(Array.isArray(data) ? data : []);

      if (showMessage) {
        setSuccess("Users refreshed successfully.");
      }
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
          err.response?.data?.message ??
          "Failed to load users.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // Resolve the role id for this page's roleFilter
    if (roleFilter) {
      getRoles().then((res) => {
        const list = res.data?.data?.results ?? res.data?.data ?? res.data?.results ?? res.data ?? [];
        const match = list.find(
          (r) => r.role_code?.toLowerCase() === roleFilter.toLowerCase() ||
                 r.role_name?.toLowerCase() === roleFilter.toLowerCase()
        );
        if (match) setRoleId(match.id);
      }).catch(() => {});
    }
  }, []);

  /* ── Filter users by role ── */
  const roleFiltered = useMemo(() => {
    if (!roleFilter) return users;

    const target = roleFilter.toLowerCase();

    return users.filter((user) =>
      (user.roles ?? []).some(
        (role) =>
          role.role_code?.toLowerCase() === target ||
          role.role_name?.toLowerCase() === target,
      ),
    );
  }, [users, roleFilter]);

  /* ── Search users ── */
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return roleFiltered;

    return roleFiltered.filter((user) =>
      [
        user.id,
        user.full_name,
        user.email,
        ...(user.roles ?? []).map((role) => role.role_name),
      ].some((value) =>
        String(value ?? "").toLowerCase().includes(query),
      ),
    );
  }, [roleFiltered, search]);

  /* ── Pagination ── */
  const paginated = useMemo(() => {
    const start = page * rowsPerPage;
    return filtered.slice(start, start + rowsPerPage);
  }, [filtered, page, rowsPerPage]);

  /* ── View user ── */
  const handleViewUser = (user) => {
    setViewUser(user);
    setViewOpen(true);
  };

  /* ── Open update dialog ── */
  const handleOpenEdit = (user) => {
    setViewUser(user);
    setEditForm({
      full_name: user.full_name ?? "",
      email:     user.email    ?? "",
    });
    setError("");
    setSuccess("");
    setEditOpen(true);
  };

  /* ── Update user ── */
  const handleUpdateUser = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setEditSubmitting(true);

    try {
      await updateUser(viewUser.id, {
        full_name: editForm.full_name.trim(),
        email:     editForm.email.trim(),
      });
      setSuccess("User updated successfully.");
      setEditOpen(false);
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to update user.",
      );
    } finally {
      setEditSubmitting(false);
    }
  };

  /* ── Activate / deactivate user ── */
  const handleToggle = async (id, current) => {
    setActionLoading(id);
    setError("");
    setSuccess("");

    try {
      await updateUserStatus(id, !current);

      setSuccess(
        `User ${current ? "deactivated" : "activated"} successfully.`,
      );

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
          err.response?.data?.message ??
          "Failed to update user status.",
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ── Open assign dialog — loads only users with NO role ── */
  const openAssignDialog = async () => {
    setError(""); setSuccess(""); setSelectedUser(null);
    setDialogOpen(true);
    try {
      const res  = await getUsers();
      const data = res.data?.data?.results ?? res.data?.data?.users ?? res.data?.data ?? res.data?.results ?? res.data ?? [];
      const all  = Array.isArray(data) ? data : [];
      // Only show users who have no role assigned yet
      const unassigned = all.filter((u) => !u.roles || u.roles.length === 0);
      setAllUsers(unassigned);
    } catch {
      setAllUsers([]);
    }
  };

  /* ── Assign selected user to this role ── */
  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedUser) { setError("Please select a user."); return; }
    setSubmitting(true); setError(""); setSuccess("");
    try {
      // Collect existing role ids + this role
      const existing  = (selectedUser.roles ?? []).map((r) => r.id ?? r.role_id).filter(Boolean);
      const newRoleIds = roleId ? [...new Set([...existing, roleId])] : existing;
      await assignUserRoles(selectedUser.id, newRoleIds);
      setSuccess(`${selectedUser.full_name || selectedUser.email} assigned as ${title} successfully.`);
      setDialogOpen(false);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.error?.message ?? err.response?.data?.message ?? "Failed to assign role.");
    } finally { setSubmitting(false); }
  };

  /* ── Initial loading ── */
  if (loading && users.length === 0) {
    return (
      <Box display="flex" justifyContent="center" mt={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      {/* Alerts */}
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

      {/* Header: title, search, refresh and add user */}
      <Paper
        variant="outlined"
        sx={{
          px: 2.5,
          py: 1.75,
          mb: 2,
          borderRadius: 2,
          borderColor: "#e2e8f0",
        }}
      >
        <Stack
          direction={{ xs: "column", lg: "row" }}
          alignItems={{ xs: "stretch", lg: "center" }}
          spacing={2}
        >
          {/* Title and user count */}
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.2}
            sx={{ flexShrink: 0, minWidth: 0 }}
          >
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: bg,
                color,
                width: 42,
                height: 42,
                borderRadius: 1.5,
              }}
            >
              {icon}
            </Avatar>

            <Box sx={{ minWidth: 0 }}>
              <Typography
                fontWeight={700}
                fontSize={16}
                color="#0f172a"
                lineHeight={1.3}
              >
                {title}
              </Typography>

              <Typography fontSize={12} color="#94a3b8">
                {filtered.length} user
                {filtered.length !== 1 ? "s" : ""} found
              </Typography>
            </Box>
          </Stack>

          {/* Search */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name, email or ID..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon
                      sx={{ color: "#94a3b8", fontSize: 19 }}
                    />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  minHeight: 40,
                  borderRadius: 2,
                  bgcolor: "#ffffff",
                  "& fieldset": {
                    borderColor: "#e2e8f0",
                  },
                  "&:hover fieldset": {
                    borderColor: "#cbd5e1",
                  },
                },
              }}
            />
          </Box>

          {/* Refresh and Add User */}
          <Stack
            direction="row"
            spacing={1}
            sx={{ flexShrink: 0 }}
          >
            <Button
              variant="outlined"
              size="medium"
              startIcon={<RefreshRoundedIcon />}
              onClick={() => fetchUsers(true)}
              disabled={loading}
              sx={{
                textTransform: "none",
                borderColor: "#e2e8f0",
                color: "#64748b",
                borderRadius: 2,
                minHeight: 40,
                whiteSpace: "nowrap",
                "&:hover": {
                  borderColor: "#cbd5e1",
                  bgcolor: "#f8fafc",
                },
              }}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              size="medium"
              startIcon={<AddRoundedIcon />}
              onClick={openAssignDialog}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                minHeight: 40,
                whiteSpace: "nowrap",
                bgcolor: color,
                "&:hover": {
                  bgcolor: color,
                  filter: "brightness(0.9)",
                },
              }}
            >
              Add {title.replace(/s$/, "")}
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Users table */}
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
                {[
                  "ID",
                  "Full Name",
                  "Email",
                  "Roles",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    sx={{
                      fontWeight: 700,
                      fontSize: 12,
                      color: "#64748b",
                      borderColor: "#f1f5f9",
                      py: 2,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    align="center"
                    sx={{ py: 5, color: "#94a3b8" }}
                  >
                    {search
                      ? "No matching users found."
                      : `No ${title} users found.`}
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((user) => (
                  <TableRow
                    key={user.id}
                    hover
                    sx={{
                      "& td": {
                        borderColor: "#f1f5f9",
                        fontSize: 13,
                        py: 1.5,
                      },
                    }}
                  >
                    {/* ID */}
                    <TableCell
                      sx={{
                        color: "#64748b",
                        fontWeight: 600,
                      }}
                    >
                      {user.id}
                    </TableCell>

                    {/* Full name */}
                    <TableCell>
                      <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1.2}
                      >
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            fontSize: 12,
                            fontWeight: 700,
                            bgcolor: bg,
                            color,
                          }}
                        >
                          {(
                            user.full_name ||
                            user.email ||
                            "?"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </Avatar>

                        <Typography
                          fontSize={13}
                          fontWeight={600}
                          color="#0f172a"
                        >
                          {user.full_name || "—"}
                        </Typography>
                      </Stack>
                    </TableCell>

                    {/* Email */}
                    <TableCell>{user.email || "—"}</TableCell>

                    {/* Roles */}
                    <TableCell>
                      {user.roles?.length ? (
                        <Stack
                          direction="row"
                          flexWrap="wrap"
                          gap={0.5}
                        >
                          {user.roles.map((role, index) => (
                            <Chip
                              key={
                                role.role_code ??
                                role.role_name ??
                                index
                              }
                              label={
                                role.role_name ??
                                role.role_code ??
                                "Role"
                              }
                              size="small"
                              sx={{
                                fontSize: 11,
                                bgcolor: bg,
                                color,
                              }}
                            />
                          ))}
                        </Stack>
                      ) : (
                        <Typography
                          fontSize={12}
                          color="#94a3b8"
                        >
                          No role
                        </Typography>
                      )}
                    </TableCell>

                    {/* Status */}
                    <TableCell>
                      <Chip
                        label={
                          user.is_active ? "Active" : "Inactive"
                        }
                        size="small"
                        sx={{
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: user.is_active
                            ? "#f0fdf4"
                            : "#f1f5f9",
                          color: user.is_active
                            ? "#15803d"
                            : "#64748b",
                          borderRadius: 1.5,
                        }}
                      />
                    </TableCell>

                    {/* Actions */}
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={0.5}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                      >
                        <Tooltip title="View user">
                          <IconButton
                            size="small"
                            onClick={() => handleViewUser(user)}
                            aria-label={`View ${user.full_name || "user"}`}
                            sx={{
                              color: "#64748b",
                              borderRadius: 1.5,
                              "&:hover": {
                                color: "#0891b2",
                                bgcolor: "#ecfeff",
                              },
                            }}
                          >
                            <VisibilityRoundedIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Tooltip title="Update user">
                          <IconButton
                            size="small"
                            onClick={() => handleOpenEdit(user)}
                            aria-label={`Update ${user.full_name || "user"}`}
                            sx={{
                              color: "#64748b",
                              borderRadius: 1.5,
                              "&:hover": {
                                color: "#7c3aed",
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
                          disabled={actionLoading === user.id}
                          onClick={() =>
                            handleToggle(user.id, user.is_active)
                          }
                          sx={{
                            textTransform: "none",
                            borderRadius: 1.5,
                            fontSize: 12,
                            whiteSpace: "nowrap",
                            borderColor: user.is_active
                              ? "#fecaca"
                              : "#bbf7d0",
                            color: user.is_active
                              ? "#dc2626"
                              : "#16a34a",
                            "&:hover": {
                              bgcolor: user.is_active
                                ? "#fef2f2"
                                : "#f0fdf4",
                            },
                          }}
                        >
                          {actionLoading === user.id
                            ? "Updating..."
                            : user.is_active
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
            Math.max(
              0,
              Math.ceil(filtered.length / rowsPerPage) - 1,
            ),
          )}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{ borderTop: "1px solid #f1f5f9" }}
        />
      </Paper>

      {/* View User dialog */}
      <Dialog
        open={viewOpen}
        onClose={() => setViewOpen(false)}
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
          User Details
          <IconButton
            onClick={() => setViewOpen(false)}
            size="small"
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ pt: 2 }}>
          {viewUser && (
            <Stack spacing={2}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Avatar sx={{ width: 52, height: 52, bgcolor: bg, color, fontWeight: 700 }}>
                  {(viewUser.full_name || viewUser.email || "?").charAt(0).toUpperCase()}
                </Avatar>
                <Box>
                  <Typography fontWeight={700}>{viewUser.full_name || "—"}</Typography>
                  <Typography fontSize={13} color="#64748b">{viewUser.email || "—"}</Typography>
                </Box>
              </Stack>
              <Divider />
              <Typography fontSize={13}><strong>User ID:</strong> {viewUser.id}</Typography>
              <Typography fontSize={13}><strong>Status:</strong> {viewUser.is_active ? "Active" : "Inactive"}</Typography>
              <Box>
                <Typography fontSize={13} fontWeight={700} mb={1}>Assigned Roles</Typography>
                {viewUser.roles?.length ? (
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {viewUser.roles.map((role, index) => (
                      <Chip key={role.role_code ?? role.role_name ?? index}
                        label={role.role_name ?? role.role_code ?? "Role"}
                        size="small" sx={{ bgcolor: bg, color }} />
                    ))}
                  </Stack>
                ) : (
                  <Typography fontSize={12} color="#94a3b8">No role assigned</Typography>
                )}
              </Box>
            </Stack>
          )}
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setViewOpen(false)}
            sx={{ textTransform: "none" }}
          >
            Close
          </Button>

          {viewUser && (
            <Button
              variant="contained"
              startIcon={<EditRoundedIcon />}
              onClick={() => {
                setViewOpen(false);
                handleOpenEdit(viewUser);
              }}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: color,
                "&:hover": {
                  bgcolor: color,
                  filter: "brightness(0.9)",
                },
              }}
            >
              Update User
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Update User dialog */}
      <Dialog
        open={editOpen}
        onClose={() => {
          if (!editSubmitting) setEditOpen(false);
        }}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleUpdateUser}>
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            Update User
            <IconButton
              onClick={() => setEditOpen(false)}
              disabled={editSubmitting}
              size="small"
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </DialogTitle>

          <Divider />

          <DialogContent sx={{ pt: 2 }}>
            <Stack spacing={2}>
              <TextField
                label="Full Name"
                fullWidth
                required
                size="small"
                value={editForm.full_name}
                onChange={(event) =>
                  setEditForm((previous) => ({
                    ...previous,
                    full_name: event.target.value,
                  }))
                }
              />

              <TextField
                label="Email Address"
                type="email"
                fullWidth
                required
                size="small"
                value={editForm.email}
                onChange={(event) =>
                  setEditForm((previous) => ({
                    ...previous,
                    email: event.target.value,
                  }))
                }
              />
            </Stack>
          </DialogContent>

          <Divider />

          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button
              onClick={() => setEditOpen(false)}
              disabled={editSubmitting}
              color="inherit"
              sx={{ textTransform: "none" }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={
                editSubmitting ||
                !editForm.full_name.trim() ||
                !editForm.email.trim()
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: color,
                "&:hover": {
                  bgcolor: color,
                  filter: "brightness(0.9)",
                },
              }}
            >
              Save Changes
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* ── Assign User to Role dialog ── */}
      <Dialog open={dialogOpen} onClose={submitting ? undefined : () => setDialogOpen(false)} fullWidth maxWidth="sm">
        <Box component="form" onSubmit={handleAssign}>
          <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            Add {title.replace(/s$/, "")}
            <IconButton onClick={() => setDialogOpen(false)} disabled={submitting} size="small">
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <Divider />
          <DialogContent sx={{ pt: 2.5 }}>
            <Stack spacing={2.5}>

              {/* User dropdown — only unassigned users */}
              <Autocomplete
                options={allUsers}
                getOptionLabel={(u) => u.full_name ? `${u.full_name} (${u.email})` : u.email}
                value={selectedUser}
                onChange={(_, val) => setSelectedUser(val)}
                isOptionEqualToValue={(a, b) => a.id === b.id}
                renderOption={(props, u) => (
                  <Box component="li" {...props} key={u.id}>
                    <Stack direction="row" alignItems="center" spacing={1.5} py={0.5}>
                      <Avatar sx={{ width: 32, height: 32, fontSize: 12, fontWeight: 700, bgcolor: `${color}18`, color }}>
                        {(u.full_name || u.email || "?").charAt(0).toUpperCase()}
                      </Avatar>
                      <Box>
                        <Typography fontSize={13} fontWeight={600} color="#0f172a">{u.full_name || "—"}</Typography>
                        <Typography fontSize={11} color="#94a3b8">{u.email}</Typography>
                      </Box>
                    </Stack>
                  </Box>
                )}
                renderInput={(params) => (
                  <TextField {...params} label="Select User" size="small" required
                    placeholder="Type name or email to search…"
                    helperText="Only users with no role assigned are shown." />
                )}
                noOptionsText={
                  allUsers.length === 0
                    ? "All users already have roles assigned."
                    : "No matching users."
                }
              />

              {/* Role auto-fill — read only */}
              <TextField
                label="Role to Assign"
                size="small"
                value={title}
                InputProps={{ readOnly: true }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    bgcolor: "#f8fafc",
                    "& fieldset": { borderColor: "#e2e8f0" },
                  },
                  "& input": { color: color, fontWeight: 700 },
                }}
                helperText="This role will be assigned to the selected user."
              />

              {/* Selected user preview card */}
              {selectedUser && (
                <Box p={2} bgcolor="#f8fafc" borderRadius={2} border="1px solid #e2e8f0">
                  <Typography fontSize={11} fontWeight={700} color="#94a3b8" textTransform="uppercase" letterSpacing={1} mb={1.5}>
                    User Details
                  </Typography>
                  <Stack direction="row" alignItems="center" spacing={1.5}>
                    <Avatar sx={{ width: 42, height: 42, fontSize: 15, fontWeight: 700, bgcolor: `${color}18`, color }}>
                      {(selectedUser.full_name || selectedUser.email || "?").charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography fontSize={14} fontWeight={700} color="#0f172a">{selectedUser.full_name || "—"}</Typography>
                      <Typography fontSize={12} color="#64748b">{selectedUser.email}</Typography>
                      <Stack direction="row" alignItems="center" spacing={0.5} mt={0.5}>
                        <Typography fontSize={11} color="#94a3b8">Current roles:</Typography>
                        {selectedUser.roles?.length > 0
                          ? selectedUser.roles.map((r, i) => (
                              <Chip key={i} label={r.role_name ?? r.role_code} size="small"
                                sx={{ fontSize: 10, bgcolor: "#f1f5f9", color: "#475569" }} />
                            ))
                          : <Typography fontSize={11} color="#94a3b8" fontStyle="italic">None</Typography>
                        }
                      </Stack>
                    </Box>
                    <Box textAlign="right">
                      <Typography fontSize={11} color="#94a3b8">Will be assigned</Typography>
                      <Typography fontSize={13} fontWeight={700} color={color}>{title.replace(/s$/, "")}</Typography>
                    </Box>
                  </Stack>
                </Box>
              )}

            </Stack>
          </DialogContent>
          <Divider />
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button onClick={() => setDialogOpen(false)} disabled={submitting} color="inherit" sx={{ textTransform: "none" }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={submitting || !selectedUser}
              sx={{ textTransform: "none", borderRadius: 2, bgcolor: color, "&:hover": { bgcolor: color, filter: "brightness(0.9)" } }}>
              {submitting ? "Assigning…" : `Assign as ${title.replace(/s$/, "")}`}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
