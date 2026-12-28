export const MedicineFormDialog = ({
    handleSubmit,
    fields,
    form,
    handleChange,
    labelClass,
    inputClass,
    manufacturers,
    suppliers,
    closeModal,
    saving,
    modal,
    categories
}) => {
    return (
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

                                            {field.name === "category" ? (
                                                <select
                                                    id={field.name}
                                                    name={field.name}
                                                    value={form.category ?? ""}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                >
                                                    <option value="">Select Category</option>
                                                    {categories.map((category) => (
                                                        <option key={category.id} value={category.id}>
                                                            {category.category_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : field.name === "manufacturer" ? (
                                                <select
                                                    id={field.name}
                                                    name={field.name}
                                                    value={form.manufacturer ?? ""}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                >
                                                    <option value="">Select Manufacturer</option>
                                                    {manufacturers.map((manufacturer) => (
                                                        <option key={manufacturer.id} value={manufacturer.id}>
                                                            {manufacturer.manufacturer_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : field.name === "supplier" ? (
                                                <select
                                                    id={field.name}
                                                    name={field.name}
                                                    value={form.supplier ?? ""}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                >
                                                    <option value="">Select Supplier</option>
                                                    {suppliers.map((supplier) => (
                                                        <option key={supplier.id} value={supplier.id}>
                                                            {supplier.supplier_name}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : field.name === "description" ? (
                                                <textarea
                                                    id={field.name}
                                                    name={field.name}
                                                    value={form[field.name] ?? ""}
                                                    onChange={handleChange}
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
    )
}