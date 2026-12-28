export const MedicineViewDialog = ({
    selectedMedicine,
    fields,
    closeModal,
    setForm,
    normalizeMedicine,
    setError,
    setModal
}) => {
    return (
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
                                                        {field.name === "category"
                                                            ? selectedMedicine.category_name || selectedMedicine.category || "—"
                                                            : field.name === "manufacturer"
                                                                ? selectedMedicine.manufacturer_name || selectedMedicine.manufacturer || "—"
                                                                : field.name === "supplier"
                                                                    ? selectedMedicine.supplier_name || selectedMedicine.supplier || "—"
                                                                    : selectedMedicine[field.name] ?? "—"}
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
    )
}