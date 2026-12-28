import { formatDate } from "../../../services/utils/formatters";

export const InventoryItemViewDialog = ({
    detailsLoading,
    selectedItem,
    fields,
    closeModal,
    setForm,
    normalizeInventoryItem,
    setError,
    setModal
}) => {
    return (
        <div className="overflow-y-auto p-5 sm:p-7">
            {detailsLoading ? (
                <p className="py-10 text-center text-gray-500">
                    Loading item details...
                </p>
            ) : selectedItem && (
                <>
                    <div className="mb-5">
                        <h3 className="text-xl font-bold text-gray-900">
                            {selectedItem.item_name}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            {selectedItem.item_code}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {fields.map((field) => {
                            let value = selectedItem[field.name];

                            if (field.name === "manufacturer") {
                                value =
                                    selectedItem.manufacturer_name ||
                                    selectedItem.manufacturer;
                            }

                            if (field.name === "supplier") {
                                value =
                                    selectedItem.supplier_name ||
                                    selectedItem.supplier;
                            }

                            if (
                                field.name === "manufacturing_date" ||
                                field.name === "expiry_date"
                            ) {
                                value = formatDate(value);
                            }

                            if (field.name === "warranty_period") {
                                value =
                                    value === null ||
                                        value === undefined
                                        ? "—"
                                        : `${value} months`;
                            }

                            return (
                                <div
                                    key={field.name}
                                    className={`rounded-lg bg-gray-50 p-3 ${field.wide
                                        ? "sm:col-span-2 lg:col-span-3"
                                        : ""
                                        }`}
                                >
                                    <p className="text-xs font-medium text-gray-500">
                                        {field.label}
                                    </p>

                                    <p className="mt-1 break-words text-sm font-medium text-gray-900">
                                        {value ?? "—"}
                                    </p>
                                </div>
                            );
                        })}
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

                {selectedItem && (
                    <button
                        onClick={() => {
                            setForm(normalizeInventoryItem(selectedItem));
                            setError("");
                            setModal("edit");
                        }}
                        className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                        Edit Item
                    </button>
                )}
            </div>
        </div>
    )
}