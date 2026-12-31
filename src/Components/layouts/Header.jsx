
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthContext";

import {
    Avatar,
    Box,
    Divider,
    Menu,
    MenuItem,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";

import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";

const PAGE_MAP = {
    "/dashboard": "Dashboard",
    "/profile": "My Profile",
    "/users": "All Users",
    "/users/front-desk": "Reception / Front Desk",
    "/users/doctors": "Doctor / Clinician",
    "/users/nurses": "Nurse / Ward Staff",
    "/users/lab": "Lab / Radiology Tech",
    "/users/pharmacists": "Pharmacists",
    "/users/billing": "Billing / Admin",
    "/roles": "Roles",
    "/permissions": "Permissions",
};

export default function Header() {
    const { user, logout } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const [anchor, setAnchor] = useState(null);

    // User information
    const name =
        user?.full_name ||
        user?.name ||
        user?.email ||
        "User";

    const role = user?.is_superuser
        ? "Super Admin"
        : user?.roles?.[0]?.role_name || "";

    // Current page name
    const page = PAGE_MAP[location.pathname] || "HIMS";

    // User initials
    const initials = name
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

    // Logout
    const handleLogout = async () => {
        setAnchor(null);

        await logout();

        navigate("/login", { replace: true });
    };

    return (
        <Box
            component="header"
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 3,
                py: 1.5,
                mb: 3,
                bgcolor: "background.paper",
                borderRadius: 3,
                boxShadow: 1,
                border: "1px solid",
                borderColor: "divider",
            }}
        >
            {/* Left - Current Page */}
            <Typography
                sx={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "text.primary",
                }}
            >
                {page}
            </Typography>

            {/* Right - Profile */}
            <Stack
                direction="row"
                spacing={1}
                sx={{
                    alignItems: "center",
                }}
            >
                {/* Profile */}
                <Tooltip title="Account">
                    <Stack
                        direction="row"
                        spacing={1.2}
                        onClick={(event) => setAnchor(event.currentTarget)}
                        sx={{
                            cursor: "pointer",
                            px: 1.5,
                            py: 0.6,
                            borderRadius: 2.5,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "background.default",
                            alignItems: "center",
                            transition: "all 0.15s ease",
                            "&:hover": {
                                bgcolor: "action.hover",
                            },
                        }}
                    >
                        <Avatar
                            sx={{
                                width: 30,
                                height: 30,
                                fontSize: 12,
                                fontWeight: 700,
                                bgcolor: "primary.main",
                            }}
                        >
                            {initials}
                        </Avatar>

                        <Box
                            sx={{
                                display: {
                                    xs: "none",
                                    md: "block",
                                },
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: "text.primary",
                                    lineHeight: 1.2,
                                }}
                            >
                                {name}
                            </Typography>

                            {role && (
                                <Typography
                                    sx={{
                                        fontSize: 11,
                                        color: "text.secondary",
                                        lineHeight: 1.3,
                                        mt: 0.3,
                                    }}
                                >
                                    {role} Account
                                </Typography>
                            )}
                        </Box>
                    </Stack>
                </Tooltip>

                {/* Profile Dropdown */}
                <Menu
                    anchorEl={anchor}
                    open={Boolean(anchor)}
                    onClose={() => setAnchor(null)}
                    slotProps={{
                        paper: {
                            elevation: 0,
                            sx: {
                                mt: 1.5,
                                minWidth: 200,
                                borderRadius: 2.5,
                                border: "1px solid",
                                borderColor: "divider",
                                boxShadow: 3,
                                overflow: "visible",
                            },
                        },
                    }}
                    transformOrigin={{
                        horizontal: "right",
                        vertical: "top",
                    }}
                    anchorOrigin={{
                        horizontal: "right",
                        vertical: "bottom",
                    }}
                >
                    {/* User Information */}
                    <Box sx={{ px: 2, py: 1.5 }}>
                        <Typography
                            sx={{
                                fontSize: 13,
                                fontWeight: 700,
                                color: "text.primary",
                            }}
                        >
                            {name}
                        </Typography>

                        <Typography
                            sx={{
                                fontSize: 11,
                                color: "text.secondary",
                            }}
                        >
                            {user?.email}
                        </Typography>
                    </Box>

                    <Divider />

                    {/* Profile */}
                    <MenuItem
                        onClick={() => {
                            setAnchor(null);
                            navigate("/profile");
                        }}
                        sx={{
                            gap: 1.5,
                            fontSize: 13,
                            py: 1,
                            color: "text.primary",
                            "&:hover": {
                                bgcolor: "action.hover",
                            },
                        }}
                    >
                        <PersonRoundedIcon
                            fontSize="small"
                            sx={{ color: "text.secondary" }}
                        />
                        Profile
                    </MenuItem>

                    {/* Logout */}
                    <MenuItem
                        onClick={handleLogout}
                        sx={{
                            gap: 1.5,
                            fontSize: 13,
                            py: 1,
                            color: "error.main",
                        }}
                    >
                        <LogoutRoundedIcon
                            fontSize="small"
                            sx={{ color: "error.main" }}
                        />
                        Logout
                    </MenuItem>
                </Menu>
            </Stack>
        </Box>
    );
}
