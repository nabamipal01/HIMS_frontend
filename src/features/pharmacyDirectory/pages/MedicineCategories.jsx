
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Tags,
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
    getMedicineCategories,
    deactivateMedicineCategory,
} from "../api/medicineCategoriesApi";

import LocalOfferRoundedIcon from "@mui/icons-material/LocalOfferRounded";

import MedicineCategoryTable from "../components/MedicineCategoryTable";
import MedicineCategoryFormDialog from "../components/MedicineCategoryFormDialog";
import MedicineCategoryViewDialog from "../components/MedicineCategoryViewDialog";
import MedicineCategoryDeactivateDialog from "../components/MedicineCategoryDeactivateDialog";

import ExportMenu from "../../../Components/common/ExportMenu";

const MedicineCategories = () => {
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [deactivating, setDeactivating] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [deactivatingCategory, setDeactivatingCategory] = useState(null);

    // Fetch categories
    const fetchCategories = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getMedicineCategories();
            const data = response?.data?.data;

            const categoryList = Array.isArray(response)
                ? response
                : Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : Array.isArray(response?.data?.results)
                            ? response.data.results
                            : [];

            // Inactive categories should not appear in the directory.
            setCategories(
                categoryList.filter(
                    (category) => category.is_active !== false
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to load medicine categories."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    // Search categories
    const filteredCategories = useMemo(() => {
        const searchValue = search.trim().toLowerCase();

        if (!searchValue) return categories;

        return categories.filter((category) => (
            category.category_name?.toLowerCase().includes(searchValue) ||
            category.category_code?.toLowerCase().includes(searchValue)
        ));
    }, [categories, search]);

    // Export columns
    const exportColumns = [
        {
            header: "S.No.",
            value: (_, index) => index + 1,
        },
        {
            header: "Category Code",
            value: (row) => row.category_code || "—",
        },
        {
            header: "Category Name",
            value: (row) => row.category_name || "—",
        },
    ];

    // Create category
    const handleAddCategory = () => {
        setFormOpen(true);
    };

    const handleCloseForm = () => {
        setFormOpen(false);
    };

    const handleFormSuccess = async () => {
        setFormOpen(false);
        setSuccess("Medicine category created successfully.");
        await fetchCategories();
    };

    // Deactivate category
    const handleDeactivateCategory = async () => {
        if (!deactivatingCategory?.id) return;

        setDeactivating(true);
        setError("");

        try {
            await deactivateMedicineCategory(deactivatingCategory.id);

            setDeactivatingCategory(null);
            setSuccess("Medicine category deactivated successfully.");

            await fetchCategories();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                "Failed to deactivate medicine category."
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
                        <LocalOfferRoundedIcon className="w-6 h-6 text-blue-600" />

                        <h1 className="text-2xl font-bold text-gray-900">
                            Medicine Categories
                        </h1>
                    </div>

                    <p className="text-sm text-gray-500 mt-1">
                        Manage medicine categories used in the pharmacy.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAddCategory}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition"
                >
                    <Plus size={18} />
                    Add Category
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

            {/* Category Directory */}
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="p-5 border-b border-gray-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <div className="flex justify-start items-center gap-2">
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Category Directory
                                </h2>

                                <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                                    {filteredCategories.length} categor{filteredCategories.length === 1 ? "y" : "ies"}
                                </span>
                            </div>

                            <p className="text-sm text-gray-500 mt-1">
                                View and manage registered medicine categories.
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
                                    placeholder="Search categories..."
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
                                rows={filteredCategories}
                                columns={exportColumns}
                                filename="medicine-categories"
                                title="Medicine Categories"
                            />

                            <button
                                type="button"
                                onClick={fetchCategories}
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
                    ) : filteredCategories.length === 0 ? (
                        <div className="py-12 text-center">
                            <Tags className="w-10 h-10 text-gray-300 mx-auto mb-3" />

                            <h3 className="text-base font-semibold text-gray-700">
                                {search
                                    ? "No matching categories found"
                                    : "No medicine categories available"}
                            </h3>

                            <p className="text-sm text-gray-500 mt-1">
                                {search
                                    ? "Try changing your search."
                                    : "Add a medicine category to get started."}
                            </p>

                            {!search && (
                                <button
                                    type="button"
                                    onClick={handleAddCategory}
                                    className="inline-flex items-center gap-2 mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                >
                                    <Plus size={16} />
                                    Add Category
                                </button>
                            )}
                        </div>
                    ) : (
                        <MedicineCategoryTable
                            categories={filteredCategories}
                            onView={setSelectedCategory}
                            onDeactivate={setDeactivatingCategory}
                        />
                    )}
                </div>

                {/* Footer */}
                {!loading && filteredCategories.length > 0 && (
                    <div className="border-t border-gray-200 px-5 py-3">
                        <p className="text-sm text-gray-500">
                            Showing{" "}
                            <span className="font-medium text-gray-700">
                                {filteredCategories.length}
                            </span>{" "}
                            of{" "}
                            <span className="font-medium text-gray-700">
                                {categories.length}
                            </span>{" "}
                            categor{categories.length === 1 ? "y" : "ies"}
                        </p>
                    </div>
                )}
            </div>

            {/* Create Dialog */}
            <MedicineCategoryFormDialog
                open={formOpen}
                onClose={handleCloseForm}
                onSuccess={handleFormSuccess}
            />

            {/* View Dialog */}
            <MedicineCategoryViewDialog
                open={Boolean(selectedCategory)}
                category={selectedCategory}
                onClose={() => setSelectedCategory(null)}
            />

            {/* Deactivate Dialog */}
            <MedicineCategoryDeactivateDialog
                open={Boolean(deactivatingCategory)}
                category={deactivatingCategory}
                loading={deactivating}
                onClose={() => setDeactivatingCategory(null)}
                onConfirm={handleDeactivateCategory}
            />
        </div>
    );
};

export default MedicineCategories;
