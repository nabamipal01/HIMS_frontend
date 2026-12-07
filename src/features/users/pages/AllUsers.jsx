
import { useEffect, useMemo, useState } from "react";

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
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import PersonOffRoundedIcon from "@mui/icons-material/PersonOffRounded";
import PersonAddAlt1RoundedIcon from "@mui/icons-material/PersonAddAlt1Rounded";

import {
  getUsers,
  createUser,
  updateUser,
  updateUserStatus,
} from "../api/usersApi";

const COLOR = "#2563eb";
const BG = "#eff6ff";

export default function AllUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionLoading, setActionLoading] = useState(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Create
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const [createForm, setCreateForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  // View
  const [viewOpen, setViewOpen] = useState(false);
  const [viewUser, setViewUser] = useState(null);

  // Edit
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editTarget, setEditTarget] = useState(null);

  const [editForm, setEditForm] = useState({
    full_name: "",
    email: "",
  });

  /* Fetch users */
  const fetchUsers = async () => {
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
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  /* Search */
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    if (!q) return users;

    return users.filter((u) =>
      [
        u.id,
        u.full_name,
        u.email,
        ...(u.roles ?? []).map((r) => r.role_name),
      ].some((v) => String(v ?? "").toLowerCase().includes(q))
    );
  }, [users, search]);

  /* Pagination */
  const paginated = useMemo(
    () =>
      filtered.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
      ),
    [filtered, page, rowsPerPage]
  );

  /* Create user */
  const handleCreate = async (e) => {
    e.preventDefault();

    if (createForm.password !== createForm.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setCreating(true);
    setError("");
    setSuccess("");

    try {
      await createUser({
        email: createForm.email.trim(),
        full_name: createForm.full_name.trim(),
        password: createForm.password,
        confirm_password: createForm.confirm_password,
      });

      setSuccess("User created successfully.");
      setCreateOpen(false);

      setCreateForm({
        full_name: "",
        email: "",
        password: "",
        confirm_password: "",
      });

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to create user."
      );
    } finally {
      setCreating(false);
    }
  };

  /* Edit user */
  const openEdit = (u) => {
    setEditTarget(u);

    setEditForm({
      full_name: u.full_name ?? "",
      email: u.email ?? "",
    });

    setError("");
    setSuccess("");
    setEditOpen(true);
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    setEditing(true);
    setError("");
    setSuccess("");

    try {
      await updateUser(editTarget.id, {
        full_name: editForm.full_name.trim(),
        email: editForm.email.trim(),
      });

      setSuccess("User updated successfully.");
      setEditOpen(false);

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        err.response?.data?.message ??
        "Failed to update user."
      );
    } finally {
      setEditing(false);
    }
  };

  /* Activate / deactivate user */
  const handleToggle = async (id, current) => {
    setActionLoading(id);
    setError("");
    setSuccess("");

    try {
      await updateUserStatus(id, !current);

      setSuccess(
        `User ${current ? "deactivated" : "activated"} successfully.`
      );

      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.error?.message ??
        "Failed to update status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  if (loading && users.length === 0) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          mt: 8,
        }}
      >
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

      {/* Toolbar */}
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
          spacing={2}
          sx={{
            alignItems: {
              xs: "stretch",
              lg: "center",
            },
          }}
        >
          <Stack
            direction="row"
            spacing={1.2}
            sx={{ flexShrink: 0, alignItems: "center" }}
          >
            <Avatar
              variant="rounded"
              sx={{
                bgcolor: BG,
                color: COLOR,
                width: 42,
                height: 42,
                borderRadius: 1.5,
              }}
            >
              <PeopleAltRoundedIcon />
            </Avatar>

            <Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: 16,
                  color: "#0f172a",
                  lineHeight: 1.3,
                }}
              >
                All Users
              </Typography>

              <Typography
                sx={{
                  fontSize: 12,
                  color: "#94a3b8",
                }}
              >
                {filtered.length} user
                {filtered.length !== 1 ? "s" : ""} found
              </Typography>
            </Box>
          </Stack>

          <TextField
            fullWidth
            size="small"
            placeholder="Search by name, email, ID or role…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRoundedIcon sx={{ color: "#94a3b8", fontSize: 18 }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              flex: 1,
              "& .MuiOutlinedInput-root": {
                borderRadius: 2,
                bgcolor: "#f8fafc",
                "& fieldset": {
                  borderColor: "#e2e8f0",
                },
              },
            }}
          />

          <Stack
            direction="row"
            spacing={1}
            sx={{ flexShrink: 0 }}
          >
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshRoundedIcon />}
              onClick={fetchUsers}
              disabled={loading}
              sx={{
                textTransform: "none",
                borderColor: "#e2e8f0",
                color: "#64748b",
                borderRadius: 2,
                whiteSpace: "nowrap",
              }}
            >
              Refresh
            </Button>

            <Button
              variant="contained"
              size="small"
              startIcon={<AddRoundedIcon />}
              onClick={() => {
                setError("");
                setSuccess("");
                setCreateOpen(true);
              }}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                whiteSpace: "nowrap",
                bgcolor: COLOR,
              }}
            >
              Create User
            </Button>
          </Stack>
        </Stack>
      </Paper>

      {/* Users Table */}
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
                  "Status",
                  "Actions",
                ].map((h) => (
                  <TableCell
                    key={h}
                    sx={{
                      fontWeight: 700,
                      fontSize: 12,
                      color: "#64748b",
                      borderColor: "#f1f5f9",
                      py: 2,
                    }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    align="center"
                    sx={{
                      py: 5,
                      color: "#94a3b8",
                    }}
                  >
                    {search
                      ? "No matching users found."
                      : "No users found."}
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((u) => (
                  <TableRow
                    key={u.id}
                    hover
                    sx={{
                      "& td": {
                        borderColor: "#f1f5f9",
                        fontSize: 13,
                        py: 1.5,
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        color: "#64748b",
                        fontWeight: 600,
                      }}
                    >
                      {u.id}
                    </TableCell>

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1.2}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          sx={{
                            width: 34,
                            height: 34,
                            fontSize: 12,
                            fontWeight: 700,
                            bgcolor: BG,
                            color: COLOR,
                          }}
                        >
                          {(u.full_name || u.email || "?")
                            .charAt(0)
                            .toUpperCase()}
                        </Avatar>

                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#0f172a",
                          }}
                        >
                          {u.full_name || "—"}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      {u.email || "—"}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={u.is_active ? "Active" : "Inactive"}
                        size="small"
                        sx={{
                          fontSize: 11,
                          fontWeight: 600,
                          bgcolor: u.is_active
                            ? "#f0fdf4"
                            : "#f1f5f9",
                          color: u.is_active
                            ? "#15803d"
                            : "#64748b",
                          borderRadius: 1.5,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ alignItems: "center" }}
                      >
                        <Tooltip title="View">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setViewUser(u);
                              setViewOpen(true);
                            }}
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

                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            onClick={() => openEdit(u)}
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

                        <Tooltip
                          title={
                            u.is_active
                              ? "Deactivate User"
                              : "Activate User"
                          }
                        >
                          <span>
                            <IconButton
                              size="small"
                              disabled={actionLoading === u.id}
                              onClick={() =>
                                handleToggle(u.id, u.is_active)
                              }
                              aria-label={
                                u.is_active
                                  ? "Deactivate user"
                                  : "Activate user"
                              }
                              sx={{
                                borderRadius: 1.5,
                                color: u.is_active
                                  ? "#dc2626"
                                  : "#16a34a",
                                "&:hover": {
                                  bgcolor: u.is_active
                                    ? "#fef2f2"
                                    : "#f0fdf4",
                                },
                              }}
                            >
                              {actionLoading === u.id ? (
                                <CircularProgress size={18} />
                              ) : u.is_active ? (
                                <PersonOffRoundedIcon fontSize="small" />
                              ) : (
                                <PersonAddAlt1RoundedIcon fontSize="small" />
                              )}
                            </IconButton>
                          </span>
                        </Tooltip>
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
              Math.ceil(filtered.length / rowsPerPage) - 1
            )
          )}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(Number(e.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
          sx={{
            borderTop: "1px solid #f1f5f9",
          }}
        />
      </Paper>

      {/* View Dialog */}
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
              <Stack
                direction="row"
                spacing={2}
                sx={{ alignItems: "center" }}
              >
                <Avatar
                  sx={{
                    width: 52,
                    height: 52,
                    bgcolor: BG,
                    color: COLOR,
                    fontWeight: 700,
                    fontSize: 20,
                  }}
                >
                  {(viewUser.full_name || viewUser.email || "?")
                    .charAt(0)
                    .toUpperCase()}
                </Avatar>

                <Box>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: 16,
                    }}
                  >
                    {viewUser.full_name || "—"}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 13,
                      color: "#64748b",
                    }}
                  >
                    {viewUser.email}
                  </Typography>
                </Box>
              </Stack>

              <Divider />

              <Typography sx={{ fontSize: 13 }}>
                <strong>ID:</strong> {viewUser.id}
              </Typography>

              <Typography sx={{ fontSize: 13 }}>
                <strong>Status:</strong>{" "}
                {viewUser.is_active ? "Active" : "Inactive"}
              </Typography>

              <Box>
                <Typography
                  sx={{
                    fontSize: 13,
                    fontWeight: 700,
                    mb: 1,
                  }}
                >
                  Roles
                </Typography>

                {viewUser.roles?.length ? (
                  <Stack
                    direction="row"
                    sx={{
                      flexWrap: "wrap",
                      gap: 1,
                    }}
                  >
                    {viewUser.roles.map((r, i) => (
                      <Chip
                        key={i}
                        label={r.role_name ?? r.role_code}
                        size="small"
                        sx={{
                          bgcolor: BG,
                          color: COLOR,
                        }}
                      />
                    ))}
                  </Stack>
                ) : (
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: "#94a3b8",
                    }}
                  >
                    No role assigned
                  </Typography>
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
                openEdit(viewUser);
              }}
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: COLOR,
              }}
            >
              Edit
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={editOpen}
        onClose={
          editing ? undefined : () => setEditOpen(false)
        }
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
            Edit User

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
            <Stack spacing={2}>
              <TextField
                label="Full Name"
                fullWidth
                required
                size="small"
                value={editForm.full_name}
                onChange={(e) =>
                  setEditForm((p) => ({
                    ...p,
                    full_name: e.target.value,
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
                onChange={(e) =>
                  setEditForm((p) => ({
                    ...p,
                    email: e.target.value,
                  }))
                }
              />
            </Stack>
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
              disabled={
                editing ||
                !editForm.full_name.trim() ||
                !editForm.email.trim()
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: COLOR,
              }}
            >
              {editing ? "Saving…" : "Save Changes"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Create Dialog */}
      <Dialog
        open={createOpen}
        onClose={
          creating ? undefined : () => setCreateOpen(false)
        }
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
            Create New User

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
                label="Full Name"
                fullWidth
                required
                size="small"
                value={createForm.full_name}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    full_name: e.target.value,
                  }))
                }
              />

              <TextField
                label="Email Address"
                type="email"
                fullWidth
                required
                size="small"
                value={createForm.email}
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    email: e.target.value,
                  }))
                }
              />

              <TextField
                label="Password"
                type="password"
                fullWidth
                required
                size="small"
                value={createForm.password}
                helperText="At least 8 characters."
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    password: e.target.value,
                  }))
                }
              />

              <TextField
                label="Confirm Password"
                type="password"
                fullWidth
                required
                size="small"
                value={createForm.confirm_password}
                error={
                  Boolean(createForm.confirm_password) &&
                  createForm.password !== createForm.confirm_password
                }
                helperText={
                  createForm.confirm_password &&
                    createForm.password !== createForm.confirm_password
                    ? "Passwords do not match."
                    : ""
                }
                onChange={(e) =>
                  setCreateForm((p) => ({
                    ...p,
                    confirm_password: e.target.value,
                  }))
                }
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
                !createForm.full_name.trim() ||
                !createForm.email.trim() ||
                !createForm.password ||
                createForm.password !== createForm.confirm_password
              }
              sx={{
                textTransform: "none",
                borderRadius: 2,
                bgcolor: COLOR,
              }}
            >
              {creating ? "Creating…" : "Create User"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
