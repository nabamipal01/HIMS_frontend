
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Factory,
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

import {
    getManufacturers,
    deactivateManufacturer,
} from "../api/manufacturersApi";

import ManufacturerTable from "../components/ManufacturerTable";
import ManufacturerFormDialog from "../components/ManufacturerFormDialog";
import ManufacturerViewDialog from "../components/ManufacturerViewDialog";
import ManufacturerDeactivateDialog from "../components/ManufacturerDeactivateDialog";

import ExportMenu from "../../../Components/common/ExportMenu";

const Manufacturers = () => {
    const [manufacturers, setManufacturers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [deactivating, setDeactivating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [selectedManufacturer, setSelectedManufacturer] = useState(null);
    const [editingManufacturer, setEditingManufacturer] = useState(null);
    const [deactivatingManufacturer, setDeactivatingManufacturer] = useState(null);

    // Fetch manufacturers
    const fetchManufacturers = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getManufacturers();
            const data = response?.data?.data;

            const manufacturerList = Array.isArray(response)
                ? response
                : Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : Array.isArray(response?.data?.results)
                            ? response.data.results
                            : [];

            // Do not display inactive manufacturers.
            setManufacturers(
                manufacturerList.filter(
                    (manufacturer) => manufacturer.is_active !== false
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load manufacturers."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchManufacturers();
    }, [fetchManufacturers]);

    // Search
    const filteredManufacturers = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        if (!searchValue) return manufacturers;

        return manufacturers.filter((manufacturer) => (
            manufacturer.manufacturer_name?.toLowerCase().includes(searchValue) ||
            manufacturer.manufacturer_code?.toLowerCase().includes(searchValue) ||
            manufacturer.contact_person?.toLowerCase().includes(searchValue) ||
            manufacturer.phone?.toLowerCase().includes(searchValue)
        ));
    }, [manufacturers, search]);

    // Export
    const exportColumns = [
        {
            header: "S.No.",
            value: (_, index) => index + 1,
        },
        {
            header: "Manufacturer Code",
            value: (row) => row.manufacturer_code || "—",
        },
        {
            header: "Manufacturer Name",
            value: (row) => row.manufacturer_name || "—",
        },
        {
            header: "Contact Person",
            value: (row) => row.contact_person || "—",
        },
        {
            header: "Phone",
            value: (row) => row.phone || "—",
        },
    ];

    // Create manufacturer
    const handleAddManufacturer = () => {
        setEditingManufacturer(null);
        setFormOpen(true);
    };

    // Edit manufacturer
    const handleEditManufacturer = (manufacturer) => {
        setEditingManufacturer(manufacturer);
        setFormOpen(true);
    };

    // Close form dialog
    const handleCloseForm = () => {
        setFormOpen(false);
        setEditingManufacturer(null);
    };

    const handleFormSuccess = async () => {
        setFormOpen(false);
        setSuccess(
            editingManufacturer
                ? "Manufacturer updated successfully."
                : "Manufacturer created successfully."
        );
        setEditingManufacturer(null);
        await fetchManufacturers();
    };

    // Deactivate manufacturer
    const handleDeactivateManufacturer = async () => {
        if (!deactivatingManufacturer?.id) return;

        setDeactivating(true);
        setError("");

        try {
            await deactivateManufacturer(deactivatingManufacturer.id);

            setDeactivatingManufacturer(null);
            setSuccess("Manufacturer deactivated successfully.");

            await fetchManufacturers();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to deactivate manufacturer."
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
                        <Factory className="w-6 h-6 text-blue-600" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Manufacturers
                        </h1>
                    </div>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage medicine manufacturers and their contact information.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAddManufacturer}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Add Manufacturer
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

            {/* Manufacturer Directory */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="p-5 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <div className="flex justify-center items-center gap-2">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Manufacturer Directory
                                </h2>

                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                    {filteredManufacturers.length} manufacturer{filteredManufacturers.length > 1 ? "s" : ""}
                                </span>
                            </div>

                            <p className="text-sm text-gray-500 mt-1">
                                View and manage registered manufacturers.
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
                                    placeholder="Search manufacturers..."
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
                                rows={filteredManufacturers}
                                columns={exportColumns}
                                filename="manufacturers"
                                title="Manufacturers"
                            />

                            <button
                                type="button"
                                onClick={fetchManufacturers}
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

                {/* Table */}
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
                    ) : filteredManufacturers.length === 0 ? (
                        <div className="py-12 text-center">
                            <Factory className="w-10 h-10 text-gray-300 mx-auto mb-3" />

                            <h3 className="text-base font-semibold text-gray-700">
                                {search
                                    ? "No matching manufacturers found"
                                    : "No manufacturers available"}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                {search
                                    ? "Try changing your search."
                                    : "Add a manufacturer to get started."}
                            </p>

                            {!search && (
                                <button
                                    type="button"
                                    onClick={handleAddManufacturer}
                                    className="inline-flex items-center gap-2 mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Plus size={16} />
                                    Add Manufacturer
                                </button>
                            )}
                        </div>
                    ) : (
                        <ManufacturerTable
                            manufacturers={filteredManufacturers}
                            onView={setSelectedManufacturer}
                            onEdit={handleEditManufacturer}
                            onDeactivate={setDeactivatingManufacturer}
                        />
                    )}
                </div>

                {/* Footer */}
                {!loading && filteredManufacturers.length > 0 && (
                    <div className="border-t border-gray-200 px-5 py-3">
                        <p className="text-sm text-gray-500">
                            Showing{" "}
                            <span className="font-medium text-gray-700">
                                {filteredManufacturers.length}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-gray-700">
                                {manufacturers.length}
                            </span>{" "}
                            manufacturer{manufacturers.length === 1 ? "" : "s"}
                        </p>
                    </div>
                )}
            </div>

            {/* Create Dialog */}
            <ManufacturerFormDialog
                open={formOpen}
                manufacturer={editingManufacturer}
                onClose={handleCloseForm}
                onSuccess={handleFormSuccess}
            />

            {/* View Dialog */}
            <ManufacturerViewDialog
                open={Boolean(selectedManufacturer)}
                manufacturer={selectedManufacturer}
                onClose={() => setSelectedManufacturer(null)}
            />

            {/* Deactivate Dialog */}
            <ManufacturerDeactivateDialog
                open={Boolean(deactivatingManufacturer)}
                manufacturer={deactivatingManufacturer}
                loading={deactivating}
                onClose={() => setDeactivatingManufacturer(null)}
                onConfirm={handleDeactivateManufacturer}
            />
        </div>
    );
};

export default Manufacturers;
