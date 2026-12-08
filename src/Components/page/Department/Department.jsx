
import { useEffect, useState } from "react";
import { Eye, Pencil, Power, Plus, RefreshCw, Search, X } from "lucide-react";

import {
  getDepartments,
  createDepartment,
  updateDepartment,
  updateDepartmentStatus,
} from "../../APIs/department";

const emptyForm = {
  department_code: "",
  department_name: "",
};

export default function Department() {
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [formData, setFormData] = useState(emptyForm);

  const fetchDepartments = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getDepartments();

      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.results)
        ? response.results
        : Array.isArray(response?.data?.results)
        ? response.data.results
        : [];

      setDepartments(list);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load departments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const closeAllModals = () => {
    setIsCreateModalOpen(false);
    setIsViewModalOpen(false);
    setIsEditModalOpen(false);
    setSelectedDepartment(null);
    setFormData(emptyForm);
    clearMessages();
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!formData.department_code.trim() || !formData.department_name.trim()) {
      setError("Please enter both department code and department name.");
      return;
    }

    setSaving(true);

    try {
      await createDepartment(formData);
      await fetchDepartments();

      closeAllModals();
      setSuccess("Department created successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create department."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleView = (department) => {
    clearMessages();
    setSelectedDepartment(department);
    setIsViewModalOpen(true);
  };

  const handleEdit = (department) => {
    clearMessages();
    setSelectedDepartment(department);

    setFormData({
      department_code: department.department_code || "",
      department_name: department.department_name || "",
    });

    setIsEditModalOpen(true);
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    clearMessages();

    if (!selectedDepartment) return;

    if (!formData.department_code.trim() || !formData.department_name.trim()) {
      setError("Please enter both department code and department name.");
      return;
    }

    setSaving(true);

    try {
      await updateDepartment(selectedDepartment.id, formData);
      await fetchDepartments();

      closeAllModals();
      setSuccess("Department updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update department."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (department) => {
    clearMessages();
    setTogglingId(department.id);

    try {
      await updateDepartmentStatus(department.id, !department.is_active);
      await fetchDepartments();

      setSuccess(
        department.is_active
          ? "Department deactivated successfully."
          : "Department activated successfully."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update department status."
      );
    } finally {
      setTogglingId(null);
    }
  };

  const filteredDepartments = departments.filter((department) => {
    const query = search.toLowerCase();

    return (
      department.department_code?.toLowerCase().includes(query) ||
      department.department_name?.toLowerCase().includes(query)
    );
  });

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    return Number.isNaN(parsedDate.getTime())
      ? "—"
      : parsedDate.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Department Management
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Create, view, edit, and manage department status.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              clearMessages();
              setFormData(emptyForm);
              setIsCreateModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Department
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            <span>{success}</span>
            <button type="button" onClick={() => setSuccess("")}>
              <X size={17} />
            </button>
          </div>
        )}

        {/* Table container */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-semibold text-gray-800">
              Departments ({filteredDepartments.length})
            </h2>

            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search departments..."
                  className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                />
              </div>

              <button
                type="button"
                onClick={fetchDepartments}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Department Code</th>
                  <th className="px-5 py-4">Department Name</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created Date</th>
                  <th className="px-5 py-4 text-center">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading && departments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-gray-500"
                    >
                      Loading departments...
                    </td>
                  </tr>
                ) : filteredDepartments.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-gray-500"
                    >
                      No departments found.
                    </td>
                  </tr>
                ) : (
                  filteredDepartments.map((department, index) => (
                    <tr
                      key={department.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4 text-gray-500">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4 font-medium text-gray-800">
                        {department.department_code}
                      </td>

                      <td className="px-5 py-4 text-gray-700">
                        {department.department_name}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            department.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {department.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-500">
                        {formatDate(department.created_at)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            title="View department"
                            onClick={() => handleView(department)}
                            className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit department"
                            onClick={() => handleEdit(department)}
                            className="rounded-md p-2 text-amber-600 hover:bg-amber-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title={
                              department.is_active
                                ? "Deactivate department"
                                : "Activate department"
                            }
                            disabled={togglingId === department.id}
                            onClick={() => handleToggleStatus(department)}
                            className={`rounded-md p-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                              department.is_active
                                ? "text-red-600 hover:bg-red-50"
                                : "text-green-600 hover:bg-green-50"
                            }`}
                          >
                            <Power size={17} />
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

      {/* Create Modal */}
      {isCreateModalOpen && (
        <DepartmentFormModal
          title="Create Department"
          formData={formData}
          onChange={handleFormChange}
          onSubmit={handleCreate}
          onClose={closeAllModals}
          saving={saving}
          submitLabel="Create Department"
        />
      )}

      {/* Edit Modal */}
      {isEditModalOpen && (
        <DepartmentFormModal
          title="Edit Department"
          formData={formData}
          onChange={handleFormChange}
          onSubmit={handleUpdate}
          onClose={closeAllModals}
          saving={saving}
          submitLabel="Save Changes"
        />
      )}

      {/* View Modal */}
      {isViewModalOpen && selectedDepartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Department Details
              </h2>
              <button
                type="button"
                onClick={closeAllModals}
                className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <DetailRow
                label="Department Code"
                value={selectedDepartment.department_code}
              />
              <DetailRow
                label="Department Name"
                value={selectedDepartment.department_name}
              />
              <DetailRow
                label="Status"
                value={selectedDepartment.is_active ? "Active" : "Inactive"}
              />
              <DetailRow
                label="Created Date"
                value={formatDate(selectedDepartment.created_at)}
              />
              <DetailRow
                label="Last Updated"
                value={formatDate(selectedDepartment.updated_at)}
              />
            </div>

            <div className="flex justify-end gap-3 border-t px-5 py-4">
              <button
                type="button"
                onClick={closeAllModals}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsViewModalOpen(false);
                  handleEdit(selectedDepartment);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <Pencil size={16} />
                Edit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DepartmentFormModal({
  title,
  formData,
  onChange,
  onSubmit,
  onClose,
  saving,
  submitLabel,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={onSubmit}>
          <div className="space-y-4 p-5">
            <div>
              <label
                htmlFor="department_code"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Department Code
              </label>
              <input
                id="department_code"
                name="department_code"
                value={formData.department_code}
                onChange={onChange}
                maxLength={30}
                required
                placeholder="e.g. HR"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="department_name"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Department Name
              </label>
              <input
                id="department_name"
                name="department_name"
                value={formData.department_name}
                onChange={onChange}
                maxLength={150}
                required
                placeholder="e.g. Human Resources"
                className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t px-5 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-3 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="break-words text-sm font-medium text-gray-800">
        {value || "—"}
      </span>
    </div>
  );
}
