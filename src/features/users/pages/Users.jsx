import { useEffect, useMemo, useState } from "react";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Typography,
  Alert,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import RefreshIcon from "@mui/icons-material/Refresh";
import AddIcon from "@mui/icons-material/Add";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import Tooltip from "@mui/material/Tooltip";
import { createUser, getUsers, setUserRoles as assignUserRoles, updateUserStatus, } from "../api/usersApi";
import { getRoles } from "../../roles/api/rolesApi";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [rolesLoading, setRolesLoading] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [savingRoles, setSavingRoles] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);

  const [newUser, setNewUser] = useState({
    email: "",
    full_name: "",
    password: "",
    confirm_password: "",
  });

  // Extract a useful message from API errors.
  const getErrorMessage = (err, fallback) =>
    err.response?.data?.message ||
    err.response?.data?.error?.message ||
    err.response?.data?.detail ||
    err.message ||
    fallback;

  // Fetch users. Avoid showing the full-page loader on refresh.
  const fetchUsers = async (showLoader = false) => {
    if (showLoader) {
      setLoading(true);
    }

    try {
      const res = await getUsers();

      const data =
        res.data?.data?.results ??
        res.data?.data?.users ??
        res.data?.results ??
        res.data?.data ??
        res.data ??
        [];

      if (!Array.isArray(data)) {
        throw new Error("Invalid users response from server.");
      }

      setUsers(data);

      // Keep the current page within the available range.
      const lastPage = Math.max(0, Math.ceil(data.length / rowsPerPage) - 1);

      setPage((currentPage) => Math.min(currentPage, lastPage));

      return data;
    } catch (err) {
      console.error("Fetch users error:", err);
      throw err;
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  };

  // Fetch active roles.
  const fetchRoles = async () => {
    setRolesLoading(true);

    try {
      const res = await getRoles();

      const data =
        res.data?.data?.results ??
        res.data?.data?.roles ??
        res.data?.results ??
        res.data?.data ??
        [];

      if (!Array.isArray(data)) {
        throw new Error("Invalid roles response from server.");
      }

      setRoles(data.filter((role) => role.is_active));
    } catch (err) {
      console.error("Fetch roles error:", err);
      setError(getErrorMessage(err, "Failed to load roles."));
    } finally {
      setRolesLoading(false);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        await fetchUsers(true);
      } catch (err) {
        setError(getErrorMessage(err, "Failed to load users."));
      }

      await fetchRoles();
    };

    initialize();
  }, []);

  // Reset the create-user form.
  const resetCreateForm = () => {
    setNewUser({
      email: "",
      full_name: "",
      password: "",
      confirm_password: "",
    });

    setSelectedRoles([]);
    setOpenCreateDialog(false);
  };

  // Create a user and optionally assign roles.
  const handleCreateUser = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !newUser.email.trim() ||
      !newUser.full_name.trim() ||
      !newUser.password ||
      !newUser.confirm_password
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (newUser.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (newUser.password !== newUser.confirm_password) {
      setError("Password and confirm password do not match.");
      return;
    }

    setCreatingUser(true);

    let userCreated = false;
    let createdUserId = null;
    const rolesToAssign = [...selectedRoles];

    try {
      const response = await createUser({
        email: newUser.email.trim(),
        full_name: newUser.full_name.trim(),
        password: newUser.password,
        confirm_password: newUser.confirm_password,
      });

      // Support common API response formats.
      const payload = response.data?.data;

      const createdUser =
        payload?.user ??
        payload?.results?.[0] ??
        (payload && !Array.isArray(payload) && payload.id ? payload : null) ??
        response.data?.user ??
        (response.data?.id ? response.data : null);

      userCreated = true;
      createdUserId = createdUser?.id ?? null;

      // Refresh even if role assignment subsequently fails.
      await fetchUsers();

      if (rolesToAssign.length > 0) {
        if (!createdUserId) {
          throw new Error(
            "User was created, but the API did not return the user ID. Please assign roles separately.",
          );
        }

        await assignUserRoles(createdUserId, rolesToAssign);

        // Refresh to display the newly assigned roles.
        await fetchUsers();
      }

      setSuccess(
        rolesToAssign.length > 0
          ? "User created and roles assigned successfully."
          : "User created successfully.",
      );

      resetCreateForm();
      setPage(0);
      setSearch("");
    } catch (err) {
      console.error("Create user error:", err);

      // If the user was already created, preserve that result.
      if (userCreated) {
        try {
          await fetchUsers();
        } catch (refreshErr) {
          console.error("Refresh after creation failed:", refreshErr);
        }

        setError(
          createdUserId && rolesToAssign.length > 0
            ? "User was created, but role assignment or refresh failed. Check the user's roles before retrying."
            : getErrorMessage(
              err,
              "User may have been created, but a follow-up operation failed.",
            ),
        );
      } else {
        setError(getErrorMessage(err, "Failed to create user."));
      }
    } finally {
      setCreatingUser(false);
    }
  };

  // Search by user ID, name, email, role name or role code.
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) => {
      const values = [
        user.id,
        user.full_name,
        user.email,
        ...(user.roles || []).map((role) => role.role_name),
        ...(user.roles || []).map((role) => role.role_code),
      ];

      return values.some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(query),
      );
    });
  }, [users, search]);

  const paginatedUsers = useMemo(() => {
    const start = page * rowsPerPage;

    return filteredUsers.slice(start, start + rowsPerPage);
  }, [filteredUsers, page, rowsPerPage]);

  // Activate or deactivate a user.
  const handleToggleStatus = async (user) => {
    if (user.is_superuser) {
      setError("Superuser account status cannot be changed.");
      return;
    }

    setActionLoading(user.id);
    setError("");
    setSuccess("");

    try {
      await updateUserStatus(user.id, !user.is_active);

      setSuccess(
        `User ${user.is_active ? "deactivated" : "activated"} successfully.`
      );

      await fetchUsers();
    } catch (err) {
      console.error("Update status error:", err);
      setError(getErrorMessage(err, "Failed to update user status."));
    } finally {
      setActionLoading(null);
    }
  };

  // Open the role assignment dialog.
  const handleOpenRoles = (user) => {
    setSelectedUser(user);
    setSelectedRoles((user.roles || []).map((role) => role.id));
    setError("");
    setSuccess("");
    setAssignDialogOpen(true);
  };

  // Save roles for an existing user.
  const handleAssignRoles = async () => {
    if (!selectedUser) return;

    setSavingRoles(true);
    setError("");
    setSuccess("");

    try {
      await assignUserRoles(selectedUser.id, selectedRoles);

      await fetchUsers();

      setSuccess("User roles updated successfully.");
      setAssignDialogOpen(false);
      setSelectedUser(null);
      setSelectedRoles([]);
    } catch (err) {
      console.error("Assign roles error:", err);
      setError(getErrorMessage(err, "Failed to assign user roles."));
    } finally {
      setSavingRoles(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", mt: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 3 }, width: "100%", minWidth: 0 }}>
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            User Management
          </Typography>

          <Typography variant="body2" color="text.secondary">
            Manage users, roles and account status.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={async () => {
              setError("");

              try {
                await fetchUsers();
                setSuccess("Users refreshed successfully.");
              } catch (err) {
                setError(getErrorMessage(err, "Failed to refresh users."));
              }
            }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setError("");
              setSuccess("");
              setOpenCreateDialog(true);
            }}
          >
            Create User
          </Button>
        </Box>
      </Box>

      {/* Notifications */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      {/* Search */}

      {/* Search + actions */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 1.5,
          mb: 2.5,
          width: "100%",
        }}
      >
        {/* Search bar */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by name, email, ID or role..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#94a3b8" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                minHeight: 40,
                borderRadius: 2,
                bgcolor: "#fff",
              },
            }}
          />
        </Box>

        {/* Refresh */}
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={async () => {
            setError("");
            try {
              await fetchUsers();
              setSuccess("Users refreshed successfully.");
            } catch (err) {
              setError(getErrorMessage(err, "Failed to refresh users."));
            }
          }}
          sx={{
            minHeight: 40,
            px: 2,
            borderRadius: 2,
            textTransform: "none",
            whiteSpace: "nowrap",
            flexShrink: 0,
            borderColor: "#e2e8f0",
            color: "#64748b",
          }}
        >
          Refresh
        </Button>

        {/* Add User */}
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setError("");
            setSuccess("");
            setOpenCreateDialog(true);
          }}
          sx={{
            minHeight: 40,
            px: 2,
            borderRadius: 2,
            textTransform: "none",
            whiteSpace: "nowrap",
            flexShrink: 0,
            bgcolor: "#7c3aed",
            "&:hover": {
              bgcolor: "#6d28d9",
            },
          }}
        >
          Add User
        </Button>
      </Box>

      {/* Users table */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: "#f5f7fb" }}>
              <TableCell>
                <strong>ID</strong>
              </TableCell>
              <TableCell>
                <strong>Full Name</strong>
              </TableCell>
              <TableCell>
                <strong>Email</strong>
              </TableCell>
              <TableCell>
                <strong>Roles</strong>
              </TableCell>
              <TableCell>
                <strong>Status</strong>
              </TableCell>
              <TableCell align="center">
                <strong>Actions</strong>
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {paginatedUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  {search ? "No matching users found." : "No users found."}
                </TableCell>
              </TableRow>
            ) : (
              paginatedUsers.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>{user.id}</TableCell>

                  <TableCell>{user.full_name || "-"}</TableCell>

                  <TableCell>{user.email || "-"}</TableCell>

                  <TableCell>
                    {user.roles?.length
                      ? user.roles
                        .map((role) => role.role_name)
                        .filter(Boolean)
                        .join(", ")
                      : "No role assigned"}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={user.is_active ? "Active" : "Inactive"}
                      color={user.is_active ? "success" : "default"}
                      size="small"
                    />
                  </TableCell>

                  <TableCell align="center">
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 0.5,
                        flexWrap: "wrap",
                      }}
                    >
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<VisibilityOutlinedIcon />}
                        onClick={() => handleViewUser(user)}
                        sx={{
                          textTransform: "none",
                          borderRadius: 1.5,
                          borderColor: "#cbd5e1",
                          color: "#475569",
                        }}
                      >
                        View
                      </Button>

                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<EditOutlinedIcon />}
                        onClick={() => handleEditUser(user)}
                        sx={{
                          textTransform: "none",
                          borderRadius: 1.5,
                          borderColor: "#ddd6fe",
                          color: "#7c3aed",
                        }}
                      >
                        Update
                      </Button>

                      <Tooltip
                        title={user.is_active ? "Deactivate User" : "Activate User"}
                      >
                        <IconButton
                          size="small"
                          color={user.is_active ? "error" : "success"}
                          disabled={actionLoading === user.id}
                          onClick={() => handleToggleStatus(user)}
                          aria-label={
                            user.is_active ? "Deactivate user" : "Activate user"
                          }
                        >
                          {user.is_active ? (
                            <BlockOutlinedIcon />
                          ) : (
                            <CheckCircleOutlineIcon />
                          )}
                        </IconButton>
                      </Tooltip>

                    </Box>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filteredUsers.length}
          page={Math.min(
            page,
            Math.max(0, Math.ceil(filteredUsers.length / rowsPerPage) - 1),
          )}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(event) => {
            setRowsPerPage(Number(event.target.value));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </TableContainer>

      {/* Create user dialog */}
      <Dialog
        open={openCreateDialog}
        onClose={creatingUser ? undefined : resetCreateForm}
        fullWidth
        maxWidth="sm"
      >
        <Box component="form" onSubmit={handleCreateUser}>
          <DialogTitle
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            Create New User
            <IconButton
              onClick={resetCreateForm}
              disabled={creatingUser}
              aria-label="Close dialog"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>

          <DialogContent dividers>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Enter the new user's account details.
            </Typography>

            <TextField
              label="Full Name"
              fullWidth
              required
              margin="normal"
              value={newUser.full_name}
              onChange={(event) =>
                setNewUser((prev) => ({
                  ...prev,
                  full_name: event.target.value,
                }))
              }
              autoComplete="name"
            />

            <TextField
              label="Email Address"
              type="email"
              fullWidth
              required
              margin="normal"
              value={newUser.email}
              onChange={(event) =>
                setNewUser((prev) => ({
                  ...prev,
                  email: event.target.value,
                }))
              }
              autoComplete="email"
            />

            <TextField
              label="Password"
              type="password"
              fullWidth
              required
              margin="normal"
              value={newUser.password}
              onChange={(event) =>
                setNewUser((prev) => ({
                  ...prev,
                  password: event.target.value,
                }))
              }
              autoComplete="new-password"
              slotProps={{
                htmlInput: { minLength: 8 },
              }}
              helperText="Use at least 8 characters."
            />

            <TextField
              label="Confirm Password"
              type="password"
              fullWidth
              required
              margin="normal"
              value={newUser.confirm_password}
              onChange={(event) =>
                setNewUser((prev) => ({
                  ...prev,
                  confirm_password: event.target.value,
                }))
              }
              autoComplete="new-password"
              error={
                Boolean(newUser.confirm_password) &&
                newUser.password !== newUser.confirm_password
              }
              helperText={
                newUser.confirm_password &&
                  newUser.password !== newUser.confirm_password
                  ? "Passwords do not match."
                  : "Re-enter the password to confirm it."
              }
            />

            <FormControl
              fullWidth
              margin="normal"
              disabled={rolesLoading || creatingUser}
            >
              <InputLabel id="create-user-roles-label">Roles</InputLabel>

              <Select
                labelId="create-user-roles-label"
                multiple
                value={selectedRoles}
                onChange={(event) => setSelectedRoles(event.target.value)}
                input={<OutlinedInput label="Roles" />}
                renderValue={(selected) =>
                  roles
                    .filter((role) => selected.includes(role.id))
                    .map((role) => role.role_name)
                    .join(", ")
                }
              >
                {roles.map((role) => (
                  <MenuItem key={role.id} value={role.id}>
                    {role.role_name} ({role.role_code})
                  </MenuItem>
                ))}
              </Select>

              {rolesLoading && (
                <Typography variant="caption">Loading roles...</Typography>
              )}

              {!rolesLoading && roles.length === 0 && (
                <Typography variant="caption">
                  No active roles available.
                </Typography>
              )}
            </FormControl>
          </DialogContent>

          <DialogActions sx={{ p: 2 }}>
            <Button
              onClick={resetCreateForm}
              color="inherit"
              disabled={creatingUser}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={
                creatingUser ||
                !newUser.email.trim() ||
                !newUser.full_name.trim() ||
                newUser.password.length < 8 ||
                !newUser.confirm_password ||
                newUser.password !== newUser.confirm_password
              }
            >
              {creatingUser ? "Creating..." : "Create User"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Assign roles dialog */}
      <Dialog
        open={assignDialogOpen}
        onClose={savingRoles ? undefined : () => setAssignDialogOpen(false)}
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
          Assign User Roles
          <IconButton
            onClick={() => setAssignDialogOpen(false)}
            disabled={savingRoles}
            aria-label="Close dialog"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {selectedUser
              ? `Select roles for ${selectedUser.full_name || selectedUser.email}.`
              : "Select roles for this user."}
          </Typography>

          <FormControl fullWidth disabled={rolesLoading || savingRoles}>
            <InputLabel id="assign-user-roles-label">Roles</InputLabel>

            <Select
              labelId="assign-user-roles-label"
              multiple
              value={selectedRoles}
              onChange={(event) => setSelectedRoles(event.target.value)}
              input={<OutlinedInput label="Roles" />}
              renderValue={(selected) =>
                roles
                  .filter((role) => selected.includes(role.id))
                  .map((role) => role.role_name)
                  .join(", ")
              }
            >
              {roles.map((role) => (
                <MenuItem key={role.id} value={role.id}>
                  {role.role_name} ({role.role_code})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="inherit"
            onClick={() => setAssignDialogOpen(false)}
            disabled={savingRoles}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleAssignRoles}
            disabled={savingRoles || rolesLoading || !selectedUser}
          >
            {savingRoles ? "Saving..." : "Save Roles"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
