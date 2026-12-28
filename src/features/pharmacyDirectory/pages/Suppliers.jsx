
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Building2,
    Plus,
    RefreshCw,
    Search,
    X,
} from "lucide-react";

import {
    Alert,
    Box,
    CircularProgress,
} from "@mui/material";

import LocalShippingRoundedIcon from "@mui/icons-material/LocalShippingRounded";

import {
    getSuppliers,
    getSupplierById,
    deactivateSupplier,
} from "../api/suppliersApi";

import SupplierTable from "../components/SupplierTable";
import SupplierFormDialog from "../components/SupplierFormDialog";
import SupplierViewDialog from "../components/SupplierViewDialog";
import SupplierDeactivateDialog from "../components/SupplierDeactivateDialog";

import ExportMenu from "../../../Components/common/ExportMenu";

const Suppliers = () => {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deactivating, setDeactivating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);

    const [selectedSupplier, setSelectedSupplier] = useState(null);
    const [deactivatingSupplier, setDeactivatingSupplier] = useState(null);

    // Fetch suppliers
    const fetchSuppliers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getSuppliers();
            const data = response?.data?.data;

            const supplierList = Array.isArray(response)
                ? response
                : Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : Array.isArray(response?.data?.results)
                            ? response.data.results
                            : [];

            // Inactive suppliers should not appear in this directory.
            setSuppliers(
                supplierList.filter(
                    (supplier) => supplier.is_active !== false
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load suppliers."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSuppliers();
    }, [fetchSuppliers]);

    // Search suppliers
    const filteredSuppliers = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        if (!searchValue) return suppliers;

        return suppliers.filter((supplier) => {
            const searchableFields = [
                supplier.supplier_code,
                supplier.supplier_name,
                supplier.vendor_type,
                supplier.contact_person,
                supplier.phone,
                supplier.email,
                supplier.city,
                supplier.state,
            ];

            return searchableFields.some((field) =>
                String(field ?? "").toLowerCase().includes(searchValue)
            );
        });
    }, [suppliers, search]);

    // Export columns
    const exportColumns = [
        {
            header: "S.No.",
            value: (_, index) => index + 1,
        },
        {
            header: "Supplier Code",
            value: (row) => row.supplier_code || "—",
        },
        {
            header: "Supplier Name",
            value: (row) => row.supplier_name || "—",
        },
        {
            header: "Vendor Type",
            value: (row) => row.vendor_type || "—",
        },
        {
            header: "Contact Person",
            value: (row) => row.contact_person || "—",
        },
        {
            header: "Phone",
            value: (row) => row.phone || "—",
        },
        {
            header: "Email",
            value: (row) => row.email || "—",
        },
        {
            header: "City",
            value: (row) => row.city || "—",
        },
        {
            header: "State",
            value: (row) => row.state || "—",
        },
    ];

    // Add supplier
    const handleAddSupplier = () => {
        setEditingSupplier(null);
        setFormOpen(true);
    };

    // Edit supplier - fetch complete details
    const handleEditSupplier = async (supplier) => {
        setError("");

        try {
            const response = await getSupplierById(supplier.id);
            const supplierData = response?.data?.data;

            if (!supplierData) {
                throw new Error("Supplier details not found.");
            }

            setEditingSupplier(supplierData);
            setFormOpen(true);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.message ||
                "Failed to load supplier details."
            );
        }
    };

    // View supplier - fetch complete details
    const handleViewSupplier = async (supplier) => {
        setError("");

        try {
            const response = await getSupplierById(supplier.id);
            const supplierData = response?.data?.data;

            if (!supplierData) {
                throw new Error("Supplier details not found.");
            }

            setSelectedSupplier(supplierData);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                err.message ||
                "Failed to load supplier details."
            );
        }
    };

    // Close supplier form
    const handleCloseForm = () => {
        setFormOpen(false);
        setEditingSupplier(null);
    };

    // Successful create/update
    const handleFormSuccess = async () => {
        const wasEditing = Boolean(editingSupplier);

        handleCloseForm();

        setSuccess(
            wasEditing
                ? "Supplier updated successfully."
                : "Supplier created successfully."
        );

        await fetchSuppliers();
    };

    // Confirm deactivation
    const handleDeactivateSupplier = async () => {
        if (!deactivatingSupplier?.id) return;

        setDeactivating(true);
        setError("");

        try {
            await deactivateSupplier(deactivatingSupplier.id);

            setDeactivatingSupplier(null);
            setSuccess("Supplier deactivated successfully.");

            await fetchSuppliers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to deactivate supplier."
            );
        } finally {
            setDeactivating(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <LocalShippingRoundedIcon className="w-6 h-6 text-blue-600" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Suppliers
                        </h1>
                    </div>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage pharmacy suppliers and their contact information.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAddSupplier}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Add Supplier
                </button>
            </div>

            {/* Alerts */}
            {success && (
                <Alert
                    severity="success"
                    onClose={() => setSuccess("")}
                >
                    {success}
                </Alert>
            )}

            {error && (
                <Alert
                    severity="error"
                    onClose={() => setError("")}
                >
                    {error}
                </Alert>
            )}

            {/* Supplier Directory */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                {/* Directory Header */}
                <div className="p-5 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Supplier Directory
                                </h2>

                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                    {filteredSuppliers.length} Supplier{filteredSuppliers.length === 1 ? "" : "s"}
                                </span>
                            </div>

                            <p className="text-sm text-gray-500 mt-1">
                                View and manage registered suppliers.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                            {/* Search */}
                            <div className="relative">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search suppliers..."
                                    className="w-full sm:w-64 rounded-lg border border-gray-300 py-2.5 pl-10 pr-9 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />

                                {search && (
                                    <button
                                        type="button"
                                        onClick={() => setSearch("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        aria-label="Clear search"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>

                            <ExportMenu
                                rows={filteredSuppliers}
                                columns={exportColumns}
                                filename="suppliers"
                                title="Suppliers"
                            />

                            {/* Refresh */}
                            <button
                                type="button"
                                onClick={fetchSuppliers}
                                disabled={loading}
                                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={16}
                                    className={loading ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table Content */}
                <div className="p-4">
                    {loading ? (
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            py={8}
                        >
                            <CircularProgress size={30} />
                        </Box>
                    ) : filteredSuppliers.length === 0 ? (
                        <div className="py-12 text-center">
                            <Building2 className="w-10 h-10 text-gray-300 mx-auto mb-3" />

                            <h3 className="text-base font-semibold text-gray-700">
                                {search
                                    ? "No matching suppliers found"
                                    : "No suppliers available"}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                {search
                                    ? "Try changing your search."
                                    : "Add a supplier to get started."}
                            </p>

                            {!search && (
                                <button
                                    type="button"
                                    onClick={handleAddSupplier}
                                    className="inline-flex items-center gap-2 mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Plus size={16} />
                                    Add Supplier
                                </button>
                            )}
                        </div>
                    ) : (
                        <SupplierTable
                            suppliers={filteredSuppliers}
                            onView={handleViewSupplier}
                            onEdit={handleEditSupplier}
                            onDeactivate={setDeactivatingSupplier}
                        />
                    )}
                </div>

                {/* Table Footer */}
                {!loading && filteredSuppliers.length > 0 && (
                    <div className="border-t border-gray-200 px-5 py-3">
                        <p className="text-sm text-gray-500">
                            Showing{" "}
                            <span className="font-medium text-gray-700">
                                {filteredSuppliers.length}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-gray-700">
                                {suppliers.length}
                            </span>{" "}
                            {suppliers.length === 1 ? "supplier" : "suppliers"}
                        </p>
                    </div>
                )}
            </div>

            {/* Add / Edit Dialog */}
            <SupplierFormDialog
                open={formOpen}
                supplier={editingSupplier}
                onClose={handleCloseForm}
                onSuccess={handleFormSuccess}
            />

            {/* View Dialog */}
            <SupplierViewDialog
                open={Boolean(selectedSupplier)}
                supplier={selectedSupplier}
                onClose={() => setSelectedSupplier(null)}
            />

            {/* Deactivate Dialog */}
            <SupplierDeactivateDialog
                open={Boolean(deactivatingSupplier)}
                supplier={deactivatingSupplier}
                loading={deactivating}
                onClose={() => setDeactivatingSupplier(null)}
                onConfirm={handleDeactivateSupplier}
            />
        </div>
    );
};

export default Suppliers;
