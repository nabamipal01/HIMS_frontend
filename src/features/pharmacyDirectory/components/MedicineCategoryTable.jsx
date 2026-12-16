
import {
    Box,
    IconButton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography,
} from "@mui/material";

import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";

const MedicineCategoryTable = ({
    categories = [],
    onView,
    onDeactivate,
}) => {
    return (
        <TableContainer>
            <Table sx={{ minWidth: 600 }}>
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>
                            Category
                        </TableCell>

                        <TableCell sx={{ fontWeight: 700 }}>
                            Category Code
                        </TableCell>

                        <TableCell
                            align="center"
                            sx={{ fontWeight: 700 }}
                        >
                            Actions
                        </TableCell>
                    </TableRow>
                </TableHead>

                <TableBody>
                    {categories.map((category) => (
                        <TableRow key={category.id} hover>
                            <TableCell>
                                <Box
                                    display="flex"
                                    alignItems="center"
                                    gap={1.5}
                                >
                                    <Box
                                        sx={{
                                            width: 38,
                                            height: 38,
                                            borderRadius: 2,
                                            bgcolor: "primary.50",
                                            color: "primary.main",
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        <CategoryRoundedIcon fontSize="small" />
                                    </Box>

                                    <Typography
                                        variant="body2"
                                        fontWeight={600}
                                    >
                                        {category.category_name || "—"}
                                    </Typography>
                                </Box>
                            </TableCell>

                            <TableCell>
                                {category.category_code || "—"}
                            </TableCell>

                            <TableCell align="center">
                                <Box
                                    display="flex"
                                    justifyContent="center"
                                    gap={0.5}
                                >
                                    <Tooltip title="View category">
                                        <IconButton
                                            size="small"
                                            color="primary"
                                            onClick={() => onView?.(category)}
                                        >
                                            <VisibilityRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>

                                    <Tooltip title="Deactivate category">
                                        <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() => onDeactivate?.(category)}
                                        >
                                            <DeleteOutlineRoundedIcon fontSize="small" />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </TableCell>
                        </TableRow>
                    ))}

                    {categories.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} align="center">
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    py={4}
                                >
                                    No medicine categories found.
                                </Typography>
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default MedicineCategoryTable;
