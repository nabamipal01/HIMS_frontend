
import { Box } from "@mui/material";

export default function PageContainer({
    children,
    sx = {},
}) {
    return (
        <Box
            sx={{
                width: "100%",
                minWidth: 0,
                // minHeight: "100%",
                bgcolor: "background.default",
                p: {
                    xs: 2,
                    sm: 2.5,
                    md: 3,
                },
                borderRadius: 3,
                ...sx,
            }}
        >
            {children}
        </Box>
    );
}
