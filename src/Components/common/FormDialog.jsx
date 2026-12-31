
import {
    Box,
    Divider,
    Paper,
    Stack,
    Typography,
} from "@mui/material";

export default function FormDialog({
    icon,
    title,
    description,
    children,
}) {
    return (
        <Paper
            elevation={0}
            sx={{
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2.5,
                overflow: "hidden",
                bgcolor: "background.paper",
            }}
        >
            {/* Section Header */}
            <Box
                sx={{
                    px: 2.5,
                    py: 2,
                }}
            >
                <Stack
                    direction="row"
                    spacing={1.5}
                    sx={{
                        alignItems: "center",
                    }}
                >
                    {/* Icon */}
                    <Box
                        sx={{
                            width: 38,
                            height: 38,
                            borderRadius: 2,
                            bgcolor: "primary.light",
                            color: "primary.dark",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                        }}
                    >
                        {icon}
                    </Box>

                    {/* Title and Description */}
                    <Box
                        sx={{
                            minWidth: 0,
                        }}
                    >
                        <Typography
                            sx={{
                                fontWeight: 700,
                                fontSize: 14,
                                color: "text.primary",
                            }}
                        >
                            {title}
                        </Typography>

                        {description && (
                            <Typography
                                sx={{
                                    fontSize: 11,
                                    color: "text.secondary",
                                    mt: 0.3,
                                }}
                            >
                                {description}
                            </Typography>
                        )}
                    </Box>
                </Stack>
            </Box>

            <Divider />

            {/* Section Content */}
            <Box
                sx={{
                    p: {
                        xs: 2,
                        sm: 2.5,
                    },
                }}
            >
                {children}
            </Box>
        </Paper>
    );
}
