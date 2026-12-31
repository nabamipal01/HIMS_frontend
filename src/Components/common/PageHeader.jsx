
import { Avatar, Box, Typography } from "@mui/material";

export default function PageHeader({
    title,
    subtitle,
    icon,
    action,
    iconBackground = "primary.light",
    iconColor = "primary.dark",
}) {
    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: {
                    xs: "column",
                    sm: "row",
                },
                alignItems: {
                    xs: "stretch",
                    sm: "center",
                },
                justifyContent: "space-between",
                width: "100%",
                mb: 3,
                gap: 2,
            }}
        >
            {/* Page information */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    minWidth: 0,
                }}
            >
                {icon && (
                    <Avatar
                        variant="rounded"
                        sx={{
                            width: 50,
                            height: 50,
                            borderRadius: 2.5,
                            bgcolor: iconBackground,
                            color: iconColor,
                            flexShrink: 0,
                        }}
                    >
                        {icon}
                    </Avatar>
                )}

                <Box sx={{ minWidth: 0 }}>
                    <Typography
                        variant="h5"
                        color="text.primary"
                        fontWeight={700}
                    >
                        {title}
                    </Typography>

                    {subtitle && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 0.3 }}
                        >
                            {subtitle}
                        </Typography>
                    )}
                </Box>
            </Box>

            {/* Page action */}
            {action && (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        flexShrink: 0,
                        alignSelf: {
                            xs: "flex-start",
                            sm: "auto",
                        },
                        ml: {
                            xs: 0,
                            sm: "auto",
                        },
                    }}
                >
                    {action}
                </Box>
            )}
        </Box>
    );
}
