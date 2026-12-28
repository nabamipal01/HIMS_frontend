import { Eye, Pencil, RefreshCw, Trash } from "lucide-react"

export const MedicineTable = ({
    medicines,
    loadMedicines,
    loading,
    openView,
    openEdit,
    handleDeactivate
}) => {
    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
                <div>
                    <h2 className="font-semibold text-gray-900">
                        Medicines
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                        {medicines.length} medicine(s) displayed
                    </p>
                </div>

                <button
                    onClick={loadMedicines}
                    disabled={loading}
                    title="Refresh medicines"
                    aria-label="Refresh medicines"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition hover:bg-gray-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-[1050px] w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                            <th className="px-5 py-4">S.No.</th>
                            <th className="px-5 py-4">Medicine</th>
                            <th className="px-5 py-4">Code</th>
                            <th className="px-5 py-4">Category</th>
                            <th className="px-5 py-4">Manufacturer</th>
                            <th className="px-5 py-4">Pack Size</th>
                            <th className="px-5 py-4">Expiry Date</th>
                            <th className="px-5 py-4">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr>
                                <td colSpan="8" className="px-5 py-12 text-center text-gray-500">
                                    Loading medicines...
                                </td>
                            </tr>
                        ) : medicines.length === 0 ? (
                            <tr>
                                <td colSpan="8" className="px-5 py-12 text-center">
                                    <p className="font-medium text-gray-700">
                                        No medicines found
                                    </p>
                                    <p className="mt-1 text-gray-500">
                                        Try another ID or create a new medicine.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            medicines.map((medicine, index) => (
                                <tr
                                    key={medicine.id}
                                    className="transition hover:bg-gray-50"
                                >
                                    <td className="px-5 py-4 font-medium text-gray-700">
                                        {index + 1}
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
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={() => openView(medicine)}
                                                title="View medicine"
                                                aria-label="View medicine"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-600 transition hover:bg-blue-50"
                                            >
                                                <Eye size={17} />
                                            </button>

                                            <button
                                                onClick={() => openEdit(medicine)}
                                                title="Edit medicine"
                                                aria-label="Edit medicine"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-amber-600 transition hover:bg-amber-50"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                onClick={() => handleDeactivate(medicine)}
                                                className={`font-medium ${medicine.is_active
                                                    ? "text-red-600 hover:text-red-800"
                                                    : "text-green-600 hover:text-green-800"
                                                    }`}
                                            >
                                                {medicine.is_active ? <Trash size={17} /> : ""}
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
    )
}