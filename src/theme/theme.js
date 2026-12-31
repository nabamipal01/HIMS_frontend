
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
    palette: {
        primary: {
            main: "#2563EB",
            dark: "#1D4ED8",
            light: "#EFF6FF",
            contrastText: "#FFFFFF",
        },

        secondary: {
            main: "#64748B",
            dark: "#475569",
            light: "#F1F5F9",
            contrastText: "#FFFFFF",
        },

        success: {
            main: "#15803D",
            light: "#F0FDF4",
        },

        warning: {
            main: "#D97706",
            light: "#FFFBEB",
        },

        error: {
            main: "#DC2626",
            light: "#FEF2F2",
        },

        text: {
            primary: "#1E293B",
            secondary: "#64748B",
        },

        divider: "#E2E8F0",

        background: {
            default: "#F8FAFC",
            paper: "#FFFFFF",
        },
    },

    typography: {
        fontFamily: [
            "Inter",
            "Roboto",
            "Arial",
            "sans-serif",
        ].join(","),

        h5: {
            fontSize: "1.375rem",
            fontWeight: 700,
            lineHeight: 1.3,
            letterSpacing: "-0.025em",
        },

        h6: {
            fontSize: "1.125rem",
            fontWeight: 700,
            lineHeight: 1.4,
        },

        subtitle1: {
            fontSize: "0.875rem",
            fontWeight: 600,
        },

        subtitle2: {
            fontSize: "0.8125rem",
            fontWeight: 600,
        },

        body1: {
            fontSize: "0.8125rem",
            lineHeight: 1.5,
        },

        body2: {
            fontSize: "0.75rem",
            lineHeight: 1.5,
        },

        button: {
            fontSize: "0.8125rem",
            fontWeight: 600,
            textTransform: "none",
        },
    },

    shape: {
        borderRadius: 8,
    },

    components: {
        MuiButton: {
            defaultProps: {
                disableElevation: true,
            },

            styleOverrides: {
                root: {
                    borderRadius: 8,
                    fontWeight: 600,
                    textTransform: "none",
                    fontSize: "0.8125rem",
                },
            },
        },

        MuiTextField: {
            defaultProps: {
                size: "small",
            },
        },

        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    fontSize: "0.8125rem",
                },
            },
        },

        MuiInputLabel: {
            styleOverrides: {
                root: {
                    fontSize: "0.8125rem",
                },
            },
        },

        MuiFormHelperText: {
            styleOverrides: {
                root: {
                    fontSize: "0.6875rem",
                    marginLeft: 0,
                },
            },
        },

        MuiTableCell: {
            styleOverrides: {
                head: {
                    backgroundColor: "#F8FAFC",
                    color: "#64748B",
                    fontWeight: 700,
                    fontSize: "0.71875rem",
                    whiteSpace: "nowrap",
                },

                body: {
                    color: "#334155",
                    fontSize: "0.78125rem",
                    borderColor: "#F1F5F9",
                },
            },
        },

        MuiDialog: {
            styleOverrides: {
                paper: {
                    borderRadius: 12,
                },
            },
        },

        MuiPaper: {
            styleOverrides: {
                rounded: {
                    borderRadius: 12,
                },
            },
        },
    },
});

export default theme;
