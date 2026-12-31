
import {
    Box,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from "@mui/material";

import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

export default function CommonTable({
    columns = [],
    rows = [],
    rowKey = "id",
    minWidth = 800,
    emptyTitle = "No records found",
    emptyDescription = "There are no records to display.",
    emptyIcon,
}) {
    return (
        <TableContainer sx={{ width: "100%", overflowX: "auto" }}>
            <Table
                sx={{
                    minWidth,
                    borderCollapse: "separate",
                    borderSpacing: 0,
                }}
            >
                {/* Table header */}
                <TableHead>
                    <TableRow>
                        {columns.map((column) => (
                            <TableCell
                                key={column.key}
                                align={column.align || "left"}
                                sx={{
                                    bgcolor: "background.default",
                                    color: "text.secondary",
                                    fontSize: 11,
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.4px",
                                    whiteSpace: "nowrap",
                                    py: 1.8,
                                    px: 2,
                                    borderBottom: "1px solid",
                                    borderColor: "divider",
                                    width: column.width,
                                    ...column.headerSx,
                                }}
                            >
                                {column.label}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>

                {/* Table body */}
                <TableBody>
                    {rows.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={Math.max(columns.length, 1)}
                                align="center"
                                sx={{
                                    py: 8,
                                    borderBottom: 0,
                                }}
                            >
                                <Stack
                                    sx={{
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: 1.5,
                                        width: "100%",
                                    }}
                                >
                                    <Box
                                        sx={{
                                            width: 54,
                                            height: 54,
                                            minWidth: 54,
                                            borderRadius: "50%",
                                            bgcolor: "action.hover",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            color: "text.secondary",
                                            "& svg": {
                                                display: "block",
                                                fontSize: 28,
                                                flexShrink: 0,
                                            },
                                        }}
                                    >
                                        {emptyIcon || <InboxOutlinedIcon />}
                                    </Box>

                                    <Typography
                                        sx={{
                                            fontWeight: 700,
                                            fontSize: 14,
                                            color: "text.primary",
                                            textAlign: "center",
                                        }}
                                    >
                                        {emptyTitle}
                                    </Typography>

                                    <Typography
                                        sx={{
                                            color: "text.secondary",
                                            fontSize: 12,
                                            textAlign: "center",
                                        }}
                                    >
                                        {emptyDescription}
                                    </Typography>
                                </Stack>
                            </TableCell>
                        </TableRow>
                    ) : (
                        rows.map((row, index) => (
                            <TableRow
                                key={row[rowKey] ?? index}
                                hover
                                sx={{
                                    transition: "background-color 0.15s ease",
                                    "&:last-child td": {
                                        borderBottom: 0,
                                    },
                                }}
                            >
                                {columns.map((column) => (
                                    <TableCell
                                        key={column.key}
                                        align={column.align || "left"}
                                        sx={{
                                            py: 1.8,
                                            px: 2,
                                            borderBottom: "1px solid",
                                            borderColor: "divider",
                                            color: "text.primary",
                                            ...column.bodySx,
                                        }}
                                    >
                                        {column.render
                                            ? column.render(row, index)
                                            : row[column.key] ?? "—"}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
