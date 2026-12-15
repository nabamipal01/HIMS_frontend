
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Eye,
  RefreshCw,
  Search,
  X,
  Users,
  ClipboardList,
  Siren,
  UserRound,
  UserPlus,
} from "lucide-react";

import PatientForm from "../components/PatientForm";
import { getPatients } from "../api/patientsApi";
import PatientTable from "../components/PatientTable";
import PatientViewDialog from "../components/PatientViewDialog";
import ExportMenu from "../../../Components/common/ExportMenu";
import { formatDate } from "../../../services/utils/formatters";
import PatientEditDialog from "../components/PatientEditDialog";

const summaryCards = [
  {
    key: "total",
    title: "Total Patients",
    icon: Users,
    color: "text-blue-600",
    background: "bg-blue-50",
  },
  {
    key: "standard",
    title: "Standard Registrations",
    icon: ClipboardList,
    color: "text-teal-600",
    background: "bg-teal-50",
  },
  {
    key: "emergency",
    title: "Emergency Registrations",
    icon: Siren,
    color: "text-amber-600",
    background: "bg-amber-50",
  },
  {
    key: "active",
    title: "Active Patients",
    icon: UserRound,
    color: "text-green-600",
    background: "bg-green-50",
  },
];

const patientExportColumns = [
  {
    header: "S.No.",
    value: (_, index) => index + 1,
  },
  {
    header: "Patient Name",
    accessor: "full_name",
  },
  {
    header: "Gender",
    accessor: "gender",
  },
  {
    header: "Date of Birth",
    value: (row) => formatDate(row.date_of_birth),
  },
  {
    header: "Age",
    value: (row) =>
      row.age != null ? `${row.age} years` : "—",
  },
  {
    header: "Blood Group",
    accessor: "blood_group",
  },
  {
    header: "Registration Type",
    accessor: "registration_type",
  },
  {
    header: "Registered On",
    value: (row) => formatDate(row.created_at),
  },
];

function Patients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [registrationType, setRegistrationType] = useState("STANDARD");

  const [search, setSearch] = useState("");
  const [registrationFilter, setRegistrationFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedPatient, setSelectedPatient] = useState(null);

  const [editingPatient, setEditingPatient] = useState(null);

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const fetchPatients = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getPatients();

      const data = response?.data?.data;

      const patientList = Array.isArray(response)
        ? response
        : Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : Array.isArray(response?.data?.results)
              ? response.data.results
              : [];

      setPatients(patientList);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        "Unable to load patients. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const summary = useMemo(
    () => ({
      total: patients.length,
      standard: patients.filter(
        (patient) => patient.registration_type === "STANDARD"
      ).length,
      emergency: patients.filter(
        (patient) => patient.registration_type === "EMERGENCY"
      ).length,
      active: patients.filter((patient) => patient.is_active).length,
    }),
    [patients]
  );

  const filteredPatients = useMemo(() => {
    const query = search.trim().toLowerCase();

    return patients.filter((patient) => {
      const matchesSearch =
        !query ||
        String(patient.id ?? "").toLowerCase().includes(query) ||
        (patient.full_name || "").toLowerCase().includes(query) ||
        (patient.first_name || "").toLowerCase().includes(query) ||
        (patient.middle_name || "").toLowerCase().includes(query) ||
        (patient.last_name || "").toLowerCase().includes(query);

      const matchesRegistration =
        registrationFilter === "ALL" ||
        patient.registration_type === registrationFilter;

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && patient.is_active) ||
        (statusFilter === "INACTIVE" && !patient.is_active);

      return (
        matchesSearch &&
        matchesRegistration &&
        matchesStatus
      );
    });
  }, [patients, search, registrationFilter, statusFilter]);

  const openRegistrationForm = (type) => {
    clearMessages();
    setRegistrationType(type);
    setFormOpen(true);
  };

  const closeRegistrationForm = () => {
    setFormOpen(false);
  };

  const handleRegistrationSuccess = async () => {
    setFormOpen(false);
    setSuccess(
      registrationType === "EMERGENCY"
        ? "Emergency patient registered successfully."
        : "Patient registered successfully."
    );

    await fetchPatients();
  };

  const openEditDialog = (patient) => {
    clearMessages();
    setEditingPatient(patient);
  };

  const closeEditDialog = () => {
    setEditingPatient(null);
  };

  const handleEditSuccess = async () => {
    setEditingPatient(null);

    setSuccess("Patient details updated successfully.");

    await fetchPatients();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Patient Management
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Manage patient registrations and medical records.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => openRegistrationForm("EMERGENCY")}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-medium text-amber-700 hover:bg-amber-50"
            >
              <Siren size={18} />
              Emergency Registration
            </button>

            <button
              type="button"
              onClick={() => openRegistrationForm("STANDARD")}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              <UserPlus size={18} />
              Register Patient
            </button>
          </div>
        </div>

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span>{error}</span>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={fetchPatients}
                disabled={loading}
                className="font-semibold hover:underline disabled:opacity-50"
              >
                Retry
              </button>

              <button
                type="button"
                aria-label="Dismiss error"
                onClick={() => setError("")}
              >
                <X size={17} />
              </button>
            </div>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            <span>{success}</span>

            <button
              type="button"
              aria-label="Dismiss success message"
              onClick={() => setSuccess("")}
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Summary Cards */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.key}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.title}
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-800">
                      {summary[card.key]}
                    </p>
                  </div>

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.background} ${card.color}`}
                  >
                    <Icon size={23} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Patient Directory */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

          {/* Search and Filters */}
          <div className="flex flex-col gap-4 border-b border-gray-200 p-4 sm:p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-gray-800">
                  Patient Directory
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Showing {filteredPatients.length} of {patients.length} patient records
                </p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <ExportMenu
                  rows={filteredPatients}
                  columns={patientExportColumns}
                  filename="patients"
                  title="Patients List"
                />

                <button
                  type="button"
                  onClick={fetchPatients}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:self-auto"
                >
                  <RefreshCw
                    size={16}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_190px_160px]">
              {/* Search */}
              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or patient ID..."
                  aria-label="Search patients"
                  className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Registration Filter */}
              <select
                value={registrationFilter}
                onChange={(event) =>
                  setRegistrationFilter(event.target.value)
                }
                aria-label="Filter by registration type"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All registration types</option>
                <option value="STANDARD">Standard</option>
                <option value="EMERGENCY">Emergency</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                aria-label="Filter by patient status"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="ALL">All statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          {/* Patient Table */}
          {loading && patients.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-5 py-16">
              <RefreshCw
                size={28}
                className="animate-spin text-blue-600"
              />

              <p className="text-sm text-gray-500">
                Loading patient records...
              </p>
            </div>
          ) : error && patients.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <p className="text-sm text-gray-500">
                Unable to display patient records.
              </p>

              <button
                type="button"
                onClick={fetchPatients}
                className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredPatients.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <Users
                size={34}
                className="mx-auto mb-3 text-gray-300"
              />

              <p className="font-medium text-gray-700">
                No patients found
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter criteria.
              </p>

              {(search ||
                registrationFilter !== "ALL" ||
                statusFilter !== "ALL") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setRegistrationFilter("ALL");
                      setStatusFilter("ALL");
                    }}
                    className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Clear filters
                  </button>
                )}
            </div>
          ) : (
            <PatientTable
              patients={filteredPatients}
              onView={setSelectedPatient}
              onEdit={openEditDialog}
            />
          )}
        </div>
      </div>

      {/* Registration Form */}
      <PatientForm
        open={formOpen}
        registrationType={registrationType}
        onClose={closeRegistrationForm}
        onSuccess={handleRegistrationSuccess}
      />

      {/* Patient Details */}
      <PatientViewDialog
        open={Boolean(selectedPatient)}
        patientId={selectedPatient?.id}
        onClose={() => setSelectedPatient(null)}
      />

      {/* Edit Patient */}
      <PatientEditDialog
        open={Boolean(editingPatient)}
        patient={editingPatient}
        onClose={closeEditDialog}
        onSuccess={handleEditSuccess}
      />
    </div>
  );
}

export default Patients;
