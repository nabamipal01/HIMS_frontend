
import {
    Box,
    Button,
    Divider,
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

const createEmptyItem = () => ({
    medicine: "",
    inventory_item: "",
    requested_quantity: 1,
    reason_for_request: "",
    remarks: "",
});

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
        <Stack spacing={2}>
            <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
            >
                <Box>
                    <Typography fontWeight={700} color="#1E293B">
                        Requisition Items
                    </Typography>

                    <Typography variant="caption" color="text.secondary">
                        Add the items and quantities required.
                    </Typography>
                </Box>

                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<Add />}
                    onClick={onAdd}
                    sx={{
                        textTransform: "none",
                        borderRadius: 2,
                    }}
                >
                    Add Item
                </Button>
            </Stack>

            {items.map((item, index) => (
                <Paper
                    key={index}
                    variant="outlined"
                    sx={{
                        p: 2,
                        borderRadius: 2,
                        borderColor: "#E2E8F0",
                    }}
                >
                    <Stack
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                        mb={2}
                    >
                        <Stack direction="row" spacing={1} alignItems="center">
                            <Inventory2Outlined
                                sx={{ color: "#64748B", fontSize: 19 }}
                            />

                            <Typography
                                fontSize={13}
                                fontWeight={700}
                                color="#334155"
                            >
                                Item {index + 1}
                            </Typography>
                        </Stack>

                        <IconButton
                            size="small"
                            color="error"
                            disabled={items.length === 1}
                            onClick={() => onRemove(index)}
                        >
                            <DeleteOutlined fontSize="small" />
                        </IconButton>
                    </Stack>

                    <Stack spacing={2}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label={isMedicine ? "Select Medicine" : "Select Inventory Item"}
                            value={item[selectedField]}
                            onChange={(e) =>
                                onChange(index, selectedField, e.target.value)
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
                            inputProps={{
                                min: 1,
                                step: 1,
                            }}
                            error={Boolean(errors[index]?.requested_quantity)}
                            helperText={errors[index]?.requested_quantity || " "}
                        />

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
                            error={Boolean(errors[index]?.reason_for_request)}
                            helperText={errors[index]?.reason_for_request || " "}
                            placeholder="Explain why this item is required"
                        />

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
