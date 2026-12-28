import { Eye, Pencil, RefreshCw, Trash } from "lucide-react"

export const InventoryItemTable = ({
    inventoryItems,
    loadInventoryItems,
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
                        Inventory Items
                    </h2>

                    <p className="mt-1 text-xs text-gray-500">
                        {inventoryItems.length} item(s) displayed
                    </p>
                </div>

                <button
                    onClick={loadInventoryItems}
                    disabled={loading}
                    title="Refresh inventory items"
                    aria-label="Refresh inventory items"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 transition hover:bg-gray-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-[1100px] w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                        <tr>
                            <th className="px-5 py-4">S.No.</th>
                            <th className="px-5 py-4">Item Name</th>
                            <th className="px-5 py-4">Item Code</th>
                            <th className="px-5 py-4">Category</th>
                            <th className="px-5 py-4">Item Type</th>
                            <th className="px-5 py-4">Manufacturer</th>
                            <th className="px-5 py-4">Supplier</th>
                            <th className="px-5 py-4">Actions</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="px-5 py-12 text-center text-gray-500"
                                >
                                    Loading inventory items...
                                </td>
                            </tr>
                        ) : inventoryItems.length === 0 ? (
                            <tr>
                                <td
                                    colSpan="8"
                                    className="px-5 py-12 text-center"
                                >
                                    <p className="font-medium text-gray-700">
                                        No inventory items found
                                    </p>

                                    <p className="mt-1 text-gray-500">
                                        Try another search or add a new inventory item.
                                    </p>
                                </td>
                            </tr>
                        ) : (
                            inventoryItems.map((item, index) => (
                                <tr
                                    key={item.id}
                                    className="transition hover:bg-gray-50"
                                >
                                    <td className="px-5 py-4 font-medium text-gray-700">
                                        {index + 1}
                                    </td>

                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-gray-900">
                                            {item.item_name}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {item.brand_name || "—"}
                                        </p>
                                    </td>

                                    <td className="px-5 py-4 text-gray-600">
                                        {item.item_code || "—"}
                                    </td>

                                    <td className="px-5 py-4 text-gray-600">
                                        {item.item_category || "—"}
                                    </td>

                                    <td className="px-5 py-4 text-gray-600">
                                        {item.item_type || "—"}
                                    </td>

                                    <td className="px-5 py-4 text-gray-600">
                                        {item.manufacturer_name || "—"}
                                    </td>

                                    <td className="px-5 py-4 text-gray-600">
                                        {item.supplier_name || "—"}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => openView(item)}
                                                title="View item"
                                                aria-label="View item"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-blue-600 transition hover:bg-blue-50"
                                            >
                                                <Eye size={17} />
                                            </button>

                                            <button
                                                onClick={() => openEdit(item)}
                                                title="Edit item"
                                                aria-label="Edit item"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-amber-600 transition hover:bg-amber-50"
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                onClick={() => handleDeactivate(item)}
                                                title="Deactivate item"
                                                aria-label="Deactivate item"
                                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                                            >
                                                <Trash size={17} />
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