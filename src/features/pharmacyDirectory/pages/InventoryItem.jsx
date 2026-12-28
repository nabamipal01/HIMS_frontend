import { useEffect, useState } from "react";

import {
    getInventoryItems,
    getInventoryItemById,
    createInventoryItem,
    updateInventoryItem,
    deactivateInventoryItem,
} from "../api/inventoryItemsApi";

import { getManufacturers } from "../../pharmacyDirectory/api/manufacturersApi";
import { getSuppliers } from "../../pharmacyDirectory/api/suppliersApi";
import { formatDate } from "../../../services/utils/formatters";
import { InventoryItemTable } from "../components/InventoryItemTable";
import { InventoryItemFormDialog } from "../components/InventoryItemFormDialog";
import { InventoryItemViewDialog } from "../components/InventoryItemViewDialog";

const initialForm = {
    item_code: "",
    item_name: "",
    item_category: "",
    item_type: "",
    brand_name: "",
    model_name: "",
    model_number: "",
    manufacturer: "",
    supplier: "",
    country_of_origin: "",
    manufacturing_date: "",
    expiry_date: "",
    warranty_period: "0",
    description: "",
};

const fields = [
    { name: "item_code", label: "Item Code" },
    { name: "item_name", label: "Item Name" },
    { name: "item_category", label: "Item Category" },
    { name: "item_type", label: "Item Type" },
    { name: "brand_name", label: "Brand Name" },
    { name: "model_name", label: "Model Name" },
    { name: "model_number", label: "Model Number" },
    { name: "manufacturer", label: "Manufacturer" },
    { name: "supplier", label: "Supplier" },
    { name: "country_of_origin", label: "Country of Origin" },
    {
        name: "manufacturing_date",
        label: "Manufacturing Date",
        type: "date",
    },
    {
        name: "expiry_date",
        label: "Expiry Date",
        type: "date",
    },
    {
        name: "warranty_period",
        label: "Warranty Period (Months)",
        type: "number",
    },
    {
        name: "description",
        label: "Description",
        wide: true,
    },
];

const extractData = (response) => {
    const result = response?.data;
    return result?.data ?? result;
};

const formatInputDate = (value) => {
    if (!value) return "";
    return String(value).slice(0, 10);
};

const normalizeInventoryItem = (item = {}) => ({
    ...initialForm,
    ...item,
    manufacturer: item.manufacturer ?? "",
    supplier: item.supplier ?? "",
    manufacturing_date: formatInputDate(item.manufacturing_date),
    expiry_date: formatInputDate(item.expiry_date),
    warranty_period: String(item.warranty_period ?? 0),
});

export default function InventoryItem() {
    const [inventoryItems, setInventoryItems] = useState([]);
    const [allInventoryItems, setAllInventoryItems] = useState([]);

    const [manufacturers, setManufacturers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [searchTerm, setSearchTerm] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [modal, setModal] = useState("");
    const [selectedItem, setSelectedItem] = useState(null);
    const [form, setForm] = useState(initialForm);

    // Load active inventory items
    const loadInventoryItems = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getInventoryItems();
            const result = extractData(response);

            const activeItems = Array.isArray(result)
                ? result.filter((item) => item.is_active !== false)
                : [];

            setAllInventoryItems(activeItems);
            setInventoryItems(activeItems);
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to load inventory items."
            );
        } finally {
            setLoading(false);
        }
    };

    // Load manufacturer and supplier dropdown options
    const loadDropdownOptions = async () => {
        try {
            const [manufacturerResponse, supplierResponse] =
                await Promise.all([
                    getManufacturers(),
                    getSuppliers(),
                ]);

            const manufacturerData = extractData(manufacturerResponse);
            const supplierData = extractData(supplierResponse);

            const manufacturerList = Array.isArray(manufacturerData)
                ? manufacturerData
                : manufacturerData?.results ?? [];

            const supplierList = Array.isArray(supplierData)
                ? supplierData
                : supplierData?.results ?? [];

            setManufacturers(
                manufacturerList.filter(
                    (item) => item.is_active !== false
                )
            );

            setSuppliers(
                supplierList.filter(
                    (item) => item.is_active !== false
                )
            );

        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to load manufacturer and supplier options."
            );
        }
    };

    useEffect(() => {
        loadInventoryItems();
        loadDropdownOptions();
    }, []);

    // Search by item name or item code
    const handleSearch = (event) => {
        event.preventDefault();

        const query = searchTerm.trim().toLowerCase();

        if (!query) {
            setInventoryItems(allInventoryItems);
            return;
        }

        const filteredItems = allInventoryItems.filter((item) => {
            const itemName = String(item.item_name ?? "").toLowerCase();
            const itemCode = String(item.item_code ?? "").toLowerCase();

            return (
                itemName.includes(query) ||
                itemCode.includes(query)
            );
        });

        setInventoryItems(filteredItems);
    };

    const handleResetSearch = () => {
        setSearchTerm("");
        setInventoryItems(allInventoryItems);
        setError("");
        setSuccess("");
    };

    // Open create modal
    const openCreate = () => {
        setSelectedItem(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setModal("create");
    };

    // Open view modal
    const openView = async (item) => {
        setError("");
        setDetailsLoading(true);

        try {
            const response = await getInventoryItemById(item.id);
            const result = extractData(response);

            setSelectedItem(result);
            setModal("view");
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to load inventory item details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // Open edit modal
    const openEdit = async (item) => {
        setError("");
        setDetailsLoading(true);

        try {
            const response = await getInventoryItemById(item.id);
            const result = extractData(response);

            setSelectedItem(result);
            setForm(normalizeInventoryItem(result));
            setModal("edit");
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to load inventory item for editing."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // Close modal
    const closeModal = () => {
        if (saving) return;

        setModal("");
        setSelectedItem(null);
        setForm(initialForm);
        setError("");
    };

    // Handle input changes
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Form validation
    const validateForm = () => {
        for (const field of fields) {
            const value = form[field.name];

            if (
                value === null ||
                value === undefined ||
                String(value).trim() === ""
            ) {
                setError(`${field.label} is required.`);
                return false;
            }
        }

        const warrantyPeriod = Number(form.warranty_period);

        if (
            !Number.isInteger(warrantyPeriod) ||
            warrantyPeriod < 0
        ) {
            setError(
                "Warranty period must be a non-negative whole number."
            );
            return false;
        }

        if (
            !Number.isInteger(Number(form.manufacturer)) ||
            Number(form.manufacturer) <= 0
        ) {
            setError("Please select a valid manufacturer.");
            return false;
        }

        if (
            !Number.isInteger(Number(form.supplier)) ||
            Number(form.supplier) <= 0
        ) {
            setError("Please select a valid supplier.");
            return false;
        }

        if (form.expiry_date < form.manufacturing_date) {
            setError(
                "Expiry date cannot be earlier than manufacturing date."
            );
            return false;
        }

        return true;
    };

    // Create or update inventory item
    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        setSaving(true);
        setError("");
        setSuccess("");

        const payload = {
            ...form,
            manufacturer: Number(form.manufacturer),
            supplier: Number(form.supplier),
            warranty_period: Number(form.warranty_period),
        };

        // Item code is not accepted by the PATCH API
        if (modal === "edit") {
            delete payload.item_code;
        }

        try {
            if (modal === "create") {
                await createInventoryItem(payload);
                setSuccess("Inventory item created successfully.");
            } else {
                await updateInventoryItem(selectedItem.id, payload);
                setSuccess("Inventory item updated successfully.");
            }

            setModal("");
            setSelectedItem(null);
            setForm(initialForm);
            setSearchTerm("");

            await loadInventoryItems();
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to save inventory item. Please check the entered values."
            );
        } finally {
            setSaving(false);
        }
    };

    // One-way deactivation
    const handleDeactivate = async (item) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${item.item_name}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deactivateInventoryItem(item.id);

            setSuccess("Inventory item deactivated successfully.");

            await loadInventoryItems();
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to deactivate inventory item."
            );
        }
    };

    const inputClass =
        "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const labelClass =
        "mb-1.5 block text-sm font-medium text-gray-700";

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">

                {/* Page header */}
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            General Inventory Item Management
                        </h1>

                        <p className="mt-1 text-sm text-gray-500">
                            Manage your general inventory items and their details.
                        </p>
                    </div>

                    <button
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                        <span className="text-lg leading-none">+</span>
                        Add Inventory Item
                    </button>
                </div>

                {/* Alerts */}
                {error && !modal && (
                    <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        <span>{error}</span>

                        <button
                            onClick={() => setError("")}
                            aria-label="Dismiss error"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {success && (
                    <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                        <span>{success}</span>

                        <button
                            onClick={() => setSuccess("")}
                            aria-label="Dismiss success"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {/* Search */}
                <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <form
                        onSubmit={handleSearch}
                        className="flex w-full flex-col gap-2 sm:flex-row lg:max-w-lg"
                    >
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            placeholder="Search by item name or code..."
                            className={inputClass}
                        />

                        <button
                            type="submit"
                            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-700"
                        >
                            Search
                        </button>

                        <button
                            type="button"
                            onClick={handleResetSearch}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Reset
                        </button>
                    </form>
                </div>

                {/* Inventory items table */}
                <InventoryItemTable
                    inventoryItems={inventoryItems}
                    loadInventoryItems={loadInventoryItems}
                    loading={loading}
                    openView={openView}
                    openEdit={openEdit}
                    handleDeactivate={handleDeactivate}
                />
            </div>

            {/* Create / Edit / View modal */}
            {modal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-3 sm:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

                        {/* Modal header */}
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-7">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    {modal === "create"
                                        ? "Add Inventory Item"
                                        : modal === "edit"
                                            ? "Edit Inventory Item"
                                            : "Inventory Item Details"}
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    {modal === "view"
                                        ? `Item Code: ${selectedItem?.item_code ?? ""}`
                                        : "Enter the inventory item information below."}
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                                aria-label="Close modal"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Modal error */}
                        {error && (
                            <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:mx-7">
                                {error}
                            </div>
                        )}

                        {/* View details */}
                        {modal === "view" ? (
                            <InventoryItemViewDialog
                                detailsLoading={detailsLoading}
                                selectedItem={selectedItem}
                                fields={fields}
                                closeModal={closeModal}
                                setForm={setForm}
                                normalizeInventoryItem={normalizeInventoryItem}
                                setError={setError}
                                setModal={setModal}
                            />
                        ) : (
                            <InventoryItemFormDialog
                                handleSubmit={handleSubmit}
                                fields={fields}
                                form={form}
                                handleChange={handleChange}
                                labelClass={labelClass}
                                inputClass={inputClass}
                                manufacturers={manufacturers}
                                closeModal={closeModal}
                                saving={saving}
                                modal={modal}
                                suppliers={suppliers}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
