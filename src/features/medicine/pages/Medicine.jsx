
import { useEffect, useState } from "react";
import {
    getMedicines,
    getMedicineById,
    createMedicine,
    patchMedicine,
} from "../api/medicineApi";

import { getMedicineCategories } from "../../pharmacyDirectory/api/medicineCategoriesApi";
import { getManufacturers } from "../../pharmacyDirectory/api/manufacturersApi";
import { getSuppliers } from "../../pharmacyDirectory/api/suppliersApi";
import { deactivateMedicine } from "../api/medicineApi";
import { formatDate } from "../../../services/utils/formatters";
import { MedicineTable } from "../components/MedicineTable";
import { MedicineViewDialog } from "../components/MedicineViewDialog";
import { MedicineFormDialog } from "../components/MedicineFormDialog";

const initialForm = {
    medicine_code: "",
    medicine_name: "",
    generic_name: "",
    brand_name: "",
    category: "",
    composition: "",
    dosage_form: "",
    strength: "",
    active_ingredient: "",
    ingredient_strength: "",
    additional_ingredients: "",
    manufacturer: "",
    supplier: "",
    country_of_origin: "",
    pack_size: 1,
    manufacturing_date: "",
    expiry_date: "",
    storage_condition: "",
    temperature_range: "",
    description: "",
};

const fields = [
    { name: "medicine_code", label: "Medicine Code", required: true },
    { name: "medicine_name", label: "Medicine Name", required: true },
    { name: "generic_name", label: "Generic Name" },
    { name: "brand_name", label: "Brand Name" },
    { name: "category", label: "Category" },
    { name: "composition", label: "Composition" },
    { name: "dosage_form", label: "Dosage Form" },
    { name: "strength", label: "Strength" },
    { name: "active_ingredient", label: "Active Ingredient" },
    { name: "ingredient_strength", label: "Ingredient Strength" },
    { name: "additional_ingredients", label: "Additional Ingredients" },
    { name: "manufacturer", label: "Manufacturer" },
    { name: "supplier", label: "Supplier" },
    { name: "country_of_origin", label: "Country of Origin" },
    { name: "pack_size", label: "Pack Size", type: "number" },
    { name: "manufacturing_date", label: "Manufacturing Date", type: "date" },
    { name: "expiry_date", label: "Expiry Date", type: "date" },
    { name: "storage_condition", label: "Storage Condition" },
    { name: "temperature_range", label: "Temperature Range" },
    { name: "description", label: "Description", wide: true },
];

const extractData = (response) => {
    const data = response?.data;

    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data)) return data;

    return data?.data ?? data ?? null;
};

const normalizeMedicine = (medicine = {}) => ({
    ...initialForm,
    ...medicine,

    category: medicine.category != null
        ? String(medicine.category)
        : "",

    manufacturer: medicine.manufacturer != null
        ? String(medicine.manufacturer)
        : "",

    supplier: medicine.supplier != null
        ? String(medicine.supplier)
        : "",

    pack_size: medicine.pack_size ?? 1,

    manufacturing_date: formatDate(
        medicine.manufacturing_date
    ),

    expiry_date: formatDate(
        medicine.expiry_date
    ),
});

export default function Medicine() {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchId, setSearchId] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [modal, setModal] = useState("");
    const [selectedMedicine, setSelectedMedicine] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [categories, setCategories] = useState([]);
    const [manufacturers, setManufacturers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);

    const [allMedicines, setAllMedicines] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");

    const loadMedicines = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getMedicines();
            const result = extractData(response);

            const activeMedicines = Array.isArray(result)
                ? result.filter((medicine) => medicine.is_active !== false)
                : [];

            setAllMedicines(activeMedicines);
            setMedicines(activeMedicines);
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to load medicines."
            );
        } finally {
            setLoading(false);
        }
    };

    const loadDropdownOptions = async () => {
        try {
            const [categoryResponse, manufacturerResponse, supplierResponse] =
                await Promise.all([
                    getMedicineCategories(),
                    getManufacturers(),
                    getSuppliers(),
                ]);

            const categoryData = extractData(categoryResponse);
            const manufacturerData = extractData(manufacturerResponse);
            const supplierData = extractData(supplierResponse);

            const categoryList = Array.isArray(categoryData)
                ? categoryData
                : categoryData?.results ?? [];

            const manufacturerList = Array.isArray(manufacturerData)
                ? manufacturerData
                : manufacturerData?.results ?? [];

            const supplierList = Array.isArray(supplierData)
                ? supplierData
                : supplierData?.results ?? [];

            setCategories(
                categoryList.filter(
                    (item) => item.is_active !== false
                )
            );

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
                err.response?.data?.detail ||
                "Failed to load category, manufacturer and supplier options."
            );
        }
    };

    useEffect(() => {
        loadMedicines();
        loadDropdownOptions();
    }, []);

    const openCreate = () => {
        setSelectedMedicine(null);
        setForm(initialForm);
        setError("");
        setSuccess("");
        setModal("create");
    };

    const openView = async (medicine) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await getMedicineById(medicine.id);
            const result = extractData(response);

            setSelectedMedicine(result);
            setModal("view");
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Failed to load medicine details."
            );
        } finally {
            setLoading(false);
        }
    };

    const openEdit = async (medicine) => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await getMedicineById(medicine.id);
            const result = extractData(response);

            setSelectedMedicine(result);
            setForm(normalizeMedicine(result));
            setModal("edit");
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Failed to load medicine for editing."
            );
        } finally {
            setLoading(false);
        }
    };

    const closeModal = () => {
        if (saving) return;
        setModal("");
        setSelectedMedicine(null);
        setForm(initialForm);
        setError("");
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.medicine_code.trim()) {
            setError("Medicine code is required.");
            return;
        }

        if (!form.medicine_name.trim()) {
            setError("Medicine name is required.");
            return;
        }

        if (!form.description.trim()) {
            setError("Description cannot be blank.");
            return;
        }

        setSaving(true);
        setError("");
        setSuccess("");

        const payload = { ...form };

        // Convert foreign keys to numbers.
        for (const key of ["category", "manufacturer", "supplier"]) {
            payload[key] = payload[key]
                ? Number(payload[key])
                : null;
        }

        // Convert pack size to a number.
        payload.pack_size = Number(payload.pack_size);

        // Send empty optional dates as null.
        for (const key of ["manufacturing_date", "expiry_date"]) {
            if (!payload[key]) {
                payload[key] = null;
            }
        }

        try {
            if (modal === "create") {
                await createMedicine(payload);
                setSuccess("Medicine created successfully.");
            } else {
                await patchMedicine(selectedMedicine.id, payload);
                setSuccess("Medicine updated successfully.");
            }

            setModal("");
            setSelectedMedicine(null);

            await loadMedicines();
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to save medicine. Please check the entered values."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleSearch = (event) => {
        event.preventDefault();

        const query = searchTerm.trim().toLowerCase();

        if (!query) {
            setMedicines(allMedicines);
            return;
        }

        const filteredMedicines = allMedicines.filter((medicine) => {
            const searchableValues = [
                medicine.medicine_code,
                medicine.medicine_name,
                medicine.generic_name,
                medicine.brand_name,
                medicine.category_name,
                medicine.manufacturer_name,
                medicine.supplier_name,
                medicine.active_ingredient,
                medicine.dosage_form,
            ];

            return searchableValues.some((value) =>
                String(value ?? "").toLowerCase().includes(query)
            );
        });

        setMedicines(filteredMedicines);
    };

    const handleDeactivate = async (medicine) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${medicine.medicine_name}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await deactivateMedicine(medicine.id);

            setSuccess("Medicine deactivated successfully.");

            await loadMedicines();
        } catch (err) {
            setError(
                err.response?.data?.error?.message ||
                err.response?.data?.detail ||
                "Failed to deactivate medicine."
            );
        }
    };

    const inputClass =
        "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

    const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

    return (
        <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl">
                {/* Page header */}
                <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            Medicine Management
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage your medicine inventory and medicine details.
                        </p>
                    </div>

                    <button
                        onClick={openCreate}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                        <span className="text-lg leading-none">+</span>
                        Create Medicine
                    </button>
                </div>

                {/* Alerts */}
                {error && !modal && (
                    <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                        <span>{error}</span>
                        <button onClick={() => setError("")} aria-label="Dismiss error">
                            ✕
                        </button>
                    </div>
                )}

                {success && (
                    <div className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                        <span>{success}</span>
                        <button onClick={() => setSuccess("")} aria-label="Dismiss success">
                            ✕
                        </button>
                    </div>
                )}

                {/* Search and filters */}
                <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <form
                            onSubmit={handleSearch}
                            className="flex w-full gap-2 lg:max-w-lg"
                        >
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                                placeholder="Search by medicine name or code..."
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
                                onClick={() => {
                                    setSearchTerm("");
                                    setMedicines(allMedicines);
                                    setError("");
                                    setSuccess("");
                                }}
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Reset
                            </button>
                        </form>
                    </div>
                </div>

                {/* Medicine table */}
                <MedicineTable
                    medicines={medicines}
                    loadMedicines={loadMedicines}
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
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 sm:px-7">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    {modal === "create"
                                        ? "Create Medicine"
                                        : modal === "edit"
                                            ? "Edit Medicine"
                                            : "Medicine Details"}
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    {modal === "view"
                                        ? `Medicine ID: ${selectedMedicine?.id ?? ""}`
                                        : "Enter the medicine information below."}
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

                        {error && (
                            <div className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:mx-7">
                                {error}
                            </div>
                        )}

                        {modal === "view" ? (
                            <MedicineViewDialog
                                selectedMedicine={selectedMedicine}
                                fields={fields}
                                closeModal={closeModal}
                                setForm={setForm}
                                normalizeMedicine={normalizeMedicine}
                                setError={setError}
                                setModal={setModal}
                            />
                        ) : (
                            <MedicineFormDialog
                                handleSubmit={handleSubmit}
                                fields={fields}
                                form={form}
                                handleChange={handleChange}
                                labelClass={labelClass}
                                inputClass={inputClass}
                                manufacturers={manufacturers}
                                suppliers={suppliers}
                                closeModal={closeModal}
                                saving={saving}
                                modal={modal}
                                categories={categories}
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
