
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Warehouse,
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
    getStores,
    deactivateStore,
} from "../api/storesApi";

import StoreTable from "../components/StoreTable";
import StoreFormDialog from "../components/StoreFormDialog";
import StoreViewDialog from "../components/StoreViewDialog";
import StoreDeactivateDialog from "../components/StoreDeactivateDialog";

import ExportMenu from "../../../Components/common/ExportMenu";

const Stores = () => {
    const [stores, setStores] = useState([]);

    const [loading, setLoading] = useState(true);
    const [deactivating, setDeactivating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editingStore, setEditingStore] = useState(null);

    const [selectedStore, setSelectedStore] = useState(null);
    const [deactivatingStore, setDeactivatingStore] = useState(null);

    // Fetch storage locations
    const fetchStores = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getStores();
            const data = response?.data?.data;

            const storeList = Array.isArray(response)
                ? response
                : Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : Array.isArray(response?.data?.results)
                            ? response.data.results
                            : [];

            // Inactive storage locations should not appear in the directory.
            setStores(
                storeList.filter(
                    (store) => store.is_active !== false
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load storage locations."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchStores();
    }, [fetchStores]);

    // Search storage locations
    const filteredStores = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        if (!searchValue) return stores;

        return stores.filter((store) => (
            store.store_name?.toLowerCase().includes(searchValue) ||
            store.store_code?.toLowerCase().includes(searchValue) ||
            store.store_type?.toLowerCase().includes(searchValue) ||
            store.store_location?.toLowerCase().includes(searchValue)
        ));
    }, [stores, search]);

    // Export columns
    const exportColumns = [
        {
            header: "S.No.",
            value: (_, index) => index + 1,
        },
        {
            header: "Store Code",
            value: (row) => row.store_code || "—",
        },
        {
            header: "Store Name",
            value: (row) => row.store_name || "—",
        },
        {
            header: "Store Type",
            value: (row) => row.store_type || "—",
        },
        {
            header: "Store Location",
            value: (row) => row.store_location || "—",
        },
    ];

    // Add storage location
    const handleAddStore = () => {
        setEditingStore(null);
        setFormOpen(true);
    };

    // Edit storage location
    const handleEditStore = (store) => {
        setEditingStore(store);
        setFormOpen(true);
    };

    const handleCloseForm = () => {
        setFormOpen(false);
        setEditingStore(null);
    };

    const handleFormSuccess = async () => {
        const wasEditing = Boolean(editingStore);

        handleCloseForm();

        setSuccess(
            wasEditing
                ? "Storage location updated successfully."
                : "Storage location created successfully."
        );

        await fetchStores();
    };

    // Deactivate storage location
    const handleDeactivateStore = async () => {
        if (!deactivatingStore?.id) return;

        setDeactivating(true);
        setError("");

        try {
            await deactivateStore(deactivatingStore.id);

            setDeactivatingStore(null);
            setSuccess("Storage location deactivated successfully.");

            await fetchStores();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to deactivate storage location."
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
                        <Warehouse className="w-6 h-6 text-blue-600" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Storage Locations
                        </h1>
                    </div>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage pharmacy stores and their storage locations.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAddStore}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Add Storage Location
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

            {/* Storage Location Directory */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="p-5 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <div className="flex justify-center items-center gap-2">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Storage Location Directory
                                </h2>

                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                    {filteredStores.length} location{filteredStores.length === 1 ? "" : "s"}
                                </span>
                            </div>

                            <p className="text-sm text-gray-500 mt-1">
                                View and manage registered storage locations.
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
                                    placeholder="Search storage locations..."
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
                                rows={filteredStores}
                                columns={exportColumns}
                                filename="storage-locations"
                                title="Storage Locations"
                            />

                            <button
                                type="button"
                                onClick={fetchStores}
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
                    ) : filteredStores.length === 0 ? (
                        <div className="py-12 text-center">
                            <Warehouse className="w-10 h-10 text-gray-300 mx-auto mb-3" />

                            <h3 className="text-base font-semibold text-gray-700">
                                {search
                                    ? "No matching storage locations found"
                                    : "No storage locations available"}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                {search
                                    ? "Try changing your search."
                                    : "Add a storage location to get started."}
                            </p>

                            {!search && (
                                <button
                                    type="button"
                                    onClick={handleAddStore}
                                    className="inline-flex items-center gap-2 mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Plus size={16} />
                                    Add Storage Location
                                </button>
                            )}
                        </div>
                    ) : (
                        <StoreTable
                            stores={filteredStores}
                            onView={setSelectedStore}
                            onEdit={handleEditStore}
                            onDeactivate={setDeactivatingStore}
                        />
                    )}
                </div>

                {/* Footer */}
                {!loading && filteredStores.length > 0 && (
                    <div className="border-t border-gray-200 px-5 py-3">
                        <p className="text-sm text-gray-500">
                            Showing{" "}
                            <span className="font-medium text-gray-700">
                                {filteredStores.length}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-gray-700">
                                {stores.length}
                            </span>{" "}
                            storage location{stores.length === 1 ? "" : "s"}
                        </p>
                    </div>
                )}
            </div>

            {/* Add / Edit Dialog */}
            <StoreFormDialog
                open={formOpen}
                store={editingStore}
                onClose={handleCloseForm}
                onSuccess={handleFormSuccess}
            />

            {/* View Dialog */}
            <StoreViewDialog
                open={Boolean(selectedStore)}
                store={selectedStore}
                onClose={() => setSelectedStore(null)}
            />

            {/* Deactivate Dialog */}
            <StoreDeactivateDialog
                open={Boolean(deactivatingStore)}
                store={deactivatingStore}
                loading={deactivating}
                onClose={() => setDeactivatingStore(null)}
                onConfirm={handleDeactivateStore}
            />
        </div>
    );
};

export default Stores;
