
import { useEffect, useState } from "react";
import {
    getMedicines,
    getMedicineById,
    createMedicine,
    patchMedicine,
    updateMedicineStatus,
} from "../api/medicineApi";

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
    { name: "category", label: "Category ID", type: "number" },
    { name: "composition", label: "Composition" },
    { name: "dosage_form", label: "Dosage Form" },
    { name: "strength", label: "Strength" },
    { name: "active_ingredient", label: "Active Ingredient" },
    { name: "ingredient_strength", label: "Ingredient Strength" },
    { name: "additional_ingredients", label: "Additional Ingredients" },
    { name: "manufacturer", label: "Manufacturer ID", type: "number" },
    { name: "supplier", label: "Supplier ID", type: "number" },
    { name: "country_of_origin", label: "Country of Origin" },
    { name: "pack_size", label: "Pack Size", type: "number" },
    { name: "manufacturing_date", label: "Manufacturing Date", type: "date" },
    { name: "expiry_date", label: "Expiry Date", type: "date" },
    { name: "storage_condition", label: "Storage Condition" },
    { name: "temperature_range", label: "Temperature Range" },
    { name: "description", label: "Description", wide: true },
];

const extractData = (response) => {
    const result = response?.data;
    return result?.data ?? result;
};

const formatDate = (value) => {
    if (!value) return "";
    return String(value).slice(0, 10);
};

const normalizeMedicine = (medicine = {}) => ({
    ...initialForm,
    ...medicine,
    category: medicine.category ?? "",
    manufacturer: medicine.manufacturer ?? "",
    supplier: medicine.supplier ?? "",
    pack_size: medicine.pack_size ?? 1,
    manufacturing_date: formatDate(medicine.manufacturing_date),
    expiry_date: formatDate(medicine.expiry_date),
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

    const [showInactive, setShowInactive] = useState(true);

    const loadMedicines = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await getMedicines();
            const result = extractData(response);
            setMedicines(Array.isArray(result) ? result : []);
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

    useEffect(() => {
        loadMedicines();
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
        setSaving(true);
        setError("");
        setSuccess("");

        const payload = { ...form };

        // Convert numeric foreign keys and pack size.
        for (const key of ["category", "manufacturer", "supplier"]) {
            if (payload[key] === "") {
                payload[key] = null;
            } else if (payload[key] !== null) {
                payload[key] = Number(payload[key]);
            }
        }

        payload.pack_size = Number(payload.pack_size);

        if (modal === "create") {
    if (!form.medicine_code.trim()) {
        setError("Medicine code is required.");
        return;
    }
}

if (!form.description.trim()) {
    setError("Description cannot be blank.");
    return;
}

        // Send blank optional dates as null.
        for (const key of ["manufacturing_date", "expiry_date"]) {
            if (!payload[key]) payload[key] = null;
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

    const handleStatusToggle = async (medicine) => {
        const action = medicine.is_active ? "deactivate" : "activate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${medicine.medicine_name}?`
        );

        if (!confirmed) return;

        setError("");
        setSuccess("");

        try {
            await updateMedicineStatus(medicine.id, !medicine.is_active);
            setSuccess(`Medicine ${action}d successfully.`);
            await loadMedicines();
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                `Failed to ${action} medicine. Check the status API endpoint.`
            );
        }
    };

    const handleSearch = async (event) => {
        event.preventDefault();
        setError("");
        setSuccess("");

        if (!searchId.trim()) {
            await loadMedicines();
            return;
        }

        if (!/^\d+$/.test(searchId.trim())) {
            setError("Please enter a valid numeric medicine ID.");
            return;
        }

        setLoading(true);

        try {
            const response = await getMedicineById(searchId.trim());
            const result = extractData(response);
            setMedicines(result ? [result] : []);
        } catch (err) {
            setMedicines([]);
            setError(
                err.response?.status === 404
                    ? `No medicine found with ID ${searchId}.`
                    : err.response?.data?.detail ||
                      "Failed to search for medicine."
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredMedicines = medicines.filter(
        (medicine) => showInactive || medicine.is_active
    );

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
                                type="number"
                                min="1"
                                value={searchId}
                                onChange={(event) => setSearchId(event.target.value)}
                                placeholder="Search medicine by ID..."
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
                                    setSearchId("");
                                    setError("");
                                    setSuccess("");
                                    loadMedicines();
                                }}
                                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Reset
                            </button>
                        </form>

                        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
                            <input
                                type="checkbox"
                                checked={showInactive}
                                onChange={(event) =>
                                    setShowInactive(event.target.checked)
                                }
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            Show inactive medicines
                        </label>
                    </div>
                </div>

                {/* Medicine table */}
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                        <div>
                            <h2 className="font-semibold text-gray-900">
                                Medicines
                            </h2>
                            <p className="mt-1 text-xs text-gray-500">
                                {filteredMedicines.length} medicine(s) displayed
                            </p>
                        </div>

                        <button
                            onClick={loadMedicines}
                            disabled={loading}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                            {loading ? "Loading..." : "Refresh"}
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="min-w-[1050px] w-full text-left text-sm">
                            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-4">ID</th>
                                    <th className="px-5 py-4">Medicine</th>
                                    <th className="px-5 py-4">Code</th>
                                    <th className="px-5 py-4">Category</th>
                                    <th className="px-5 py-4">Manufacturer</th>
                                    <th className="px-5 py-4">Pack Size</th>
                                    <th className="px-5 py-4">Expiry Date</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="9" className="px-5 py-12 text-center text-gray-500">
                                            Loading medicines...
                                        </td>
                                    </tr>
                                ) : filteredMedicines.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="px-5 py-12 text-center">
                                            <p className="font-medium text-gray-700">
                                                No medicines found
                                            </p>
                                            <p className="mt-1 text-gray-500">
                                                Try another ID or create a new medicine.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredMedicines.map((medicine) => (
                                        <tr
                                            key={medicine.id}
                                            className="transition hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4 font-medium text-gray-700">
                                                {medicine.id}
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-gray-900">
                                                    {medicine.medicine_name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {medicine.generic_name || "—"}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {medicine.medicine_code || "—"}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {medicine.category_name || medicine.category || "—"}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {medicine.manufacturer_name || "—"}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {medicine.pack_size ?? "—"}
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {medicine.expiry_date || "—"}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                                                        medicine.is_active
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-gray-100 text-gray-600"
                                                    }`}
                                                >
                                                    {medicine.is_active ? "Active" : "Inactive"}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => openView(medicine)}
                                                        className="font-medium text-blue-600 hover:text-blue-800"
                                                    >
                                                        View
                                                    </button>

                                                    <button
                                                        onClick={() => openEdit(medicine)}
                                                        className="font-medium text-amber-600 hover:text-amber-800"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => handleStatusToggle(medicine)}
                                                        className={`font-medium ${
                                                            medicine.is_active
                                                                ? "text-red-600 hover:text-red-800"
                                                                : "text-green-600 hover:text-green-800"
                                                        }`}
                                                    >
                                                        {medicine.is_active ? "Deactivate" : "Activate"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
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
                            <div className="overflow-y-auto p-5 sm:p-7">
                                {selectedMedicine && (
                                    <>
                                        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-900">
                                                    {selectedMedicine.medicine_name}
                                                </h3>
                                                <p className="mt-1 text-sm text-gray-500">
                                                    {selectedMedicine.medicine_code}
                                                </p>
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    selectedMedicine.is_active
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-gray-100 text-gray-600"
                                                }`}
                                            >
                                                {selectedMedicine.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                            {fields.map((field) => (
                                                <div
                                                    key={field.name}
                                                    className="rounded-lg bg-gray-50 p-3"
                                                >
                                                    <p className="text-xs font-medium text-gray-500">
                                                        {field.label}
                                                    </p>
                                                    <p className="mt-1 break-words text-sm font-medium text-gray-900">
                                                        {selectedMedicine[field.name] ?? "—"}
                                                        {field.name === "category" &&
                                                            selectedMedicine.category_name
                                                            ? ` (${selectedMedicine.category_name})`
                                                            : ""}
                                                        {field.name === "manufacturer" &&
                                                            selectedMedicine.manufacturer_name
                                                            ? ` (${selectedMedicine.manufacturer_name})`
                                                            : ""}
                                                        {field.name === "supplier" &&
                                                            selectedMedicine.supplier_name
                                                            ? ` (${selectedMedicine.supplier_name})`
                                                            : ""}
                                                    </p>
                                                </div>
                                            ))}

                                           
                                        </div>
                                    </>
                                )}

                                <div className="mt-6 flex justify-end gap-3">
                                    <button
                                        onClick={closeModal}
                                        className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                    >
                                        Close
                                    </button>

                                    <button
                                        onClick={() => {
                                            setForm(normalizeMedicine(selectedMedicine));
                                            setError("");
                                            setModal("edit");
                                        }}
                                        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                                    >
                                        Edit Medicine
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <form
                                onSubmit={handleSubmit}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                <div className="grid grid-cols-1 gap-4 overflow-y-auto p-5 sm:grid-cols-2 sm:p-7 lg:grid-cols-3">
                                    {fields.map((field) => (
                                        <div
                                            key={field.name}
                                            className={field.wide ? "sm:col-span-2 lg:col-span-3" : ""}
                                        >
                                            <label
                                                htmlFor={field.name}
                                                className={labelClass}
                                            >
                                                {field.label}
                                                {field.required && (
                                                    <span className="ml-1 text-red-500">*</span>
                                                )}
                                            </label>

                                            {field.name === "description" ? (
                                                <textarea
                                                    id={field.name}
                                                    name={field.name}
                                                    value={form[field.name] ?? ""}
                                                    onChange={handleChange}
                                                    readOnly={modal === "view"}
                                                    rows={3}
                                                    className={inputClass}
                                                />
                                            ) : (
                                                <input
                                                    id={field.name}
                                                    name={field.name}
                                                    type={field.type || "text"}
                                                    value={form[field.name] ?? ""}
                                                    onChange={handleChange}
                                                    readOnly={modal === "view"}
                                                    required={Boolean(field.required)}
                                                    min={field.type === "number" ? 1 : undefined}
                                                    className={inputClass}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-7">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={saving}
                                        className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {saving
                                            ? "Saving..."
                                            : modal === "create"
                                            ? "Create Medicine"
                                            : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
