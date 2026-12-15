
import { useState } from "react";

import {
    Button,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
} from "@mui/material";

import FileDownloadRoundedIcon from "@mui/icons-material/FileDownloadRounded";
import TableViewRoundedIcon from "@mui/icons-material/TableViewRounded";
import DescriptionRoundedIcon from "@mui/icons-material/DescriptionRounded";
import PictureAsPdfRoundedIcon from "@mui/icons-material/PictureAsPdfRounded";

import {
    exportToExcel,
    exportToCSV,
    exportToPDF,
} from "../../services/utils/exportTable";

function ExportMenu({
    rows = [],
    columns = [],
    filename = "export",
    title = "Data Report",
}) {
    const [anchorEl, setAnchorEl] = useState(null);

    const open = Boolean(anchorEl);

    const handleOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleExport = (type) => {
        const exportOptions = {
            rows,
            columns,
            filename,
            title,
        };

        if (type === "excel") {
            exportToExcel(exportOptions);
        }

        if (type === "csv") {
            exportToCSV(exportOptions);
        }

        if (type === "pdf") {
            exportToPDF(exportOptions);
        }

        handleClose();
    };

    return (
        <>
            <Button
                variant="outlined"
                startIcon={<FileDownloadRoundedIcon />}
                onClick={handleOpen}
                disabled={!rows.length || !columns.length}
                sx={{
                    textTransform: "none",
                    borderRadius: 2,
                }}
            >
                Export
            </Button>

            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
            >
                <MenuItem onClick={() => handleExport("excel")}>
                    <ListItemIcon>
                        <TableViewRoundedIcon color="success" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Download as Excel"
                        secondary=".xlsx"
                    />
                </MenuItem>

                <MenuItem onClick={() => handleExport("csv")}>
                    <ListItemIcon>
                        <DescriptionRoundedIcon color="primary" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Download as CSV"
                        secondary=".csv"
                    />
                </MenuItem>

                <MenuItem onClick={() => handleExport("pdf")}>
                    <ListItemIcon>
                        <PictureAsPdfRoundedIcon color="error" />
                    </ListItemIcon>
                    <ListItemText
                        primary="Download as PDF"
                        secondary=".pdf"
                    />
                </MenuItem>
            </Menu>
        </>
    );
}

export default ExportMenu;
