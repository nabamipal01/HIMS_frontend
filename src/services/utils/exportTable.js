
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

const getCellValue = (row, column) => {
    const value = column.value
        ? column.value(row)
        : row[column.accessor];

    return value ?? "";
};

const getExportData = (rows, columns) =>
    rows.map((row, index) =>
        columns.map((column) =>
            column.value
                ? column.value(row, index)
                : row[column.accessor] ?? ""
        )
    );

const getFileName = (filename, extension) => {
    const cleanName = filename.replace(
        /[^a-z0-9-_]/gi,
        "_"
    );

    return `${cleanName}.${extension}`;
};

// Excel export
export const exportToExcel = ({
    rows,
    columns,
    filename,
}) => {
    const headers = columns.map((column) => column.header);
    const data = getExportData(rows, columns);

    const worksheet = XLSX.utils.aoa_to_sheet([
        headers,
        ...data,
    ]);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Data"
    );

    XLSX.writeFile(
        workbook,
        getFileName(filename, "xlsx")
    );
};

// CSV export
export const exportToCSV = ({
    rows,
    columns,
    filename,
}) => {
    const headers = columns.map((column) => column.header);
    const data = getExportData(rows, columns);

    const worksheet = XLSX.utils.aoa_to_sheet([
        headers,
        ...data,
    ]);

    const csv = XLSX.utils.sheet_to_csv(worksheet);

    const blob = new Blob(
        ["\uFEFF" + csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = getFileName(filename, "csv");
    link.click();

    URL.revokeObjectURL(url);
};

// PDF export
export const exportToPDF = ({
    rows,
    columns,
    filename,
    title = "Data Report",
}) => {
    const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
    });

    const headers = columns.map((column) => column.header);
    const data = getExportData(rows, columns).map((row) =>
        row.map((value) => String(value))
    );

    doc.setFontSize(16);
    doc.text(title, 14, 15);

    doc.setFontSize(9);
    doc.text(
        `Generated on: ${new Date().toLocaleDateString()}`,
        14,
        22
    );

    autoTable(doc, {
        head: [headers],
        body: data,
        startY: 28,
        theme: "grid",
        styles: {
            fontSize: 8,
            cellPadding: 3,
            overflow: "linebreak",
        },
        headStyles: {
            fillColor: [41, 65, 95],
            textColor: 255,
            fontStyle: "bold",
        },
        margin: {
            top: 28,
            left: 14,
            right: 14,
            bottom: 14,
        },
    });

    doc.save(getFileName(filename, "pdf"));
};
