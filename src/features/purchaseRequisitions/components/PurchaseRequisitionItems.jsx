
import {
    Box,
    Button,
    IconButton,
    MenuItem,
    Paper,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

import {
    Add,
    DeleteOutlined,
    Inventory2Outlined,
} from "@mui/icons-material";

const PurchaseRequisitionItems = ({
    itemType,
    items,
    masterItems,
    loading,
    onAdd,
    onRemove,
    onChange,
    errors = [],
}) => {
    const isMedicine = itemType === "MEDICINE";

    const selectedField = isMedicine ? "medicine" : "inventory_item";

    const getMasterLabel = (master) => {
        if (isMedicine) {
            return `${master.medicine_code} - ${master.medicine_name}`;
        }

        return `${master.item_code} - ${master.item_name}`;
    };

    return (
        <Stack
            sx={{
                gap: 2,
            }}
        >
            {/* Add Item Action */}

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                }}
            >
                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={onAdd}
                    sx={{
                        textTransform: "none",
                        borderRadius: 1.8,
                        fontSize: 12.5,
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                    }}
                >
                    Add Item
                </Button>
            </Box>

            {/* Item Cards */}

            {items.map((item, index) => (
                <Paper
                    key={index}
                    variant="outlined"
                    sx={{
                        p: 2,
                        borderRadius: 2,
                        borderColor: "divider",
                        bgcolor: "background.paper",
                    }}
                >
                    {/* Item Header */}

                    <Stack
                        sx={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            mb: 2,
                        }}
                    >
                        <Stack
                            sx={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 1,
                            }}
                        >
                            <Inventory2Outlined
                                sx={{
                                    color: "text.secondary",
                                    fontSize: 19,
                                }}
                            />

                            <Typography
                                sx={{
                                    fontSize: 13,
                                    fontWeight: 700,
                                    color: "text.primary",
                                }}
                            >
                                Item {index + 1}
                            </Typography>
                        </Stack>

                        <IconButton
                            size="small"
                            color="error"
                            disabled={items.length === 1}
                            onClick={() => onRemove(index)}
                            aria-label={`Remove item ${index + 1}`}
                        >
                            <DeleteOutlined fontSize="small" />
                        </IconButton>
                    </Stack>

                    {/* Item Fields */}

                    <Stack
                        sx={{
                            gap: 2,
                        }}
                    >
                        <Box
                            sx={{
                                display: "grid",
                                gridTemplateColumns: {
                                    xs: "1fr",
                                    sm: "2fr 1fr",
                                },
                                gap: 2,
                            }}
                        >
                            {/* Medicine / Inventory Item */}

                            <TextField
                                select
                                fullWidth
                                size="small"
                                label={
                                    isMedicine
                                        ? "Select Medicine"
                                        : "Select Inventory Item"
                                }
                                value={item[selectedField]}
                                onChange={(e) =>
                                    onChange(
                                        index,
                                        selectedField,
                                        e.target.value
                                    )
                                }
                                disabled={loading}
                                error={Boolean(errors[index]?.selectedItem)}
                                helperText={
                                    errors[index]?.selectedItem ||
                                    (loading
                                        ? "Loading available items..."
                                        : `${masterItems.length} active items available`)
                                }
                            >
                                {masterItems.map((master) => (
                                    <MenuItem
                                        key={master.id}
                                        value={String(master.id)}
                                    >
                                        {getMasterLabel(master)}
                                    </MenuItem>
                                ))}
                            </TextField>

                            {/* Quantity */}

                            <TextField
                                fullWidth
                                size="small"
                                label="Requested Quantity"
                                type="number"
                                value={item.requested_quantity}
                                onChange={(e) =>
                                    onChange(
                                        index,
                                        "requested_quantity",
                                        e.target.value
                                    )
                                }
                                slotProps={{
                                    htmlInput: {
                                        min: 1,
                                        step: 1,
                                    },
                                }}
                                error={Boolean(
                                    errors[index]?.requested_quantity
                                )}
                                helperText={
                                    errors[index]?.requested_quantity || " "
                                }
                            />
                        </Box>

                        {/* Reason */}

                        <TextField
                            fullWidth
                            size="small"
                            label="Reason for Request"
                            value={item.reason_for_request}
                            onChange={(e) =>
                                onChange(
                                    index,
                                    "reason_for_request",
                                    e.target.value
                                )
                            }
                            multiline
                            minRows={2}
                            error={Boolean(
                                errors[index]?.reason_for_request
                            )}
                            helperText={
                                errors[index]?.reason_for_request || " "
                            }
                            placeholder="Explain why this item is required"
                        />

                        {/* Item Remarks */}

                        <TextField
                            fullWidth
                            size="small"
                            label="Item Remarks (Optional)"
                            value={item.remarks}
                            onChange={(e) =>
                                onChange(index, "remarks", e.target.value)
                            }
                            multiline
                            minRows={2}
                        />
                    </Stack>
                </Paper>
            ))}
        </Stack>
    );
};

export default PurchaseRequisitionItems;
