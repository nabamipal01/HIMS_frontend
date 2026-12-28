
import { useCallback, useEffect, useMemo, useState } from "react";

import {
    Alert,
    Avatar,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";

import {
    Add,
    ArrowBackIosNew,
    ArrowForwardIos,
    CalendarMonth,
    Close,
    EventBusy,
    Refresh,
    Today,
} from "@mui/icons-material";

import { getDoctors } from "../../doctors/api/doctorsApi";
import { getDoctorDepartments } from "../../doctors/api/doctorDepartmentsApi";

import {
    getDoctorSchedules,
    getDoctorScheduleSessions,
    getDoctorScheduleSlotTemplates,
    getDoctorScheduleExceptions,
    createDoctorScheduleException,
} from "../api/doctorSchedulingApi";

// ------------------------------------------------------
// CONSTANTS
// ------------------------------------------------------

const START_HOUR = 8;
const END_HOUR = 18;

const HOUR_WIDTH = 100;
const TIME_GRID_WIDTH = (END_HOUR - START_HOUR) * HOUR_WIDTH;

const WEEKDAYS = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

const EXCEPTION_TYPES = [
    {
        value: "LEAVE",
        label: "Leave",
        color: "#FEE2E2",
        text: "#B91C1C",
    },
    {
        value: "UNAVAILABLE",
        label: "Unavailable",
        color: "#FCE7F3",
        text: "#BE185D",
    },
    {
        value: "MODIFIED_HOURS",
        label: "Modified Hours",
        color: "#FEF3C7",
        text: "#92400E",
    },
];

const SLOT_COLORS = [
    { background: "#DBEAFE", color: "#1D4ED8", border: "#93C5FD" },
    { background: "#DCFCE7", color: "#166534", border: "#86EFAC" },
    { background: "#F3E8FF", color: "#7E22CE", border: "#D8B4FE" },
    { background: "#FFEDD5", color: "#9A3412", border: "#FDBA74" },
];

// ------------------------------------------------------
// HELPERS
// ------------------------------------------------------

const getArray = (response) => {
    const body = response?.data ?? response;

    if (Array.isArray(body)) return body;
    if (Array.isArray(body?.data)) return body.data;
    if (Array.isArray(body?.results)) return body.results;

    return [];
};

const getDoctorId = (doctor) => doctor?.id;

const getDoctorName = (doctor) =>
    doctor?.full_name || doctor?.doctor_name || "Unnamed Doctor";

const getDoctorPhoto = (doctor) => doctor?.profile_photo || "";

const getAssignmentDoctorId = (assignment) =>
    assignment?.doctor?.id ?? assignment?.doctor;

const getAssignmentId = (assignment) => assignment?.id;

const getDepartmentId = (assignment) =>
    assignment?.department?.id ?? assignment?.department;

const getDepartmentName = (assignment) =>
    assignment?.department_name ||
    assignment?.department?.name ||
    "Department not assigned";

const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const formatDisplayDate = (date) =>
    date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

const formatTime = (hour, minute = 0) => {
    const date = new Date();
    date.setHours(hour, minute, 0, 0);

    return date.toLocaleTimeString("en-IN", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
    });
};

const formatApiTime = (time) => {
    if (!time) return "";

    const [hour, minute] = time.split(":").map(Number);
    return formatTime(hour, minute);
};

const getWeekStart = (date) => {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);
    result.setDate(result.getDate() - result.getDay());

    return result;
};

const addDays = (date, days) => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
};

const timeToMinutes = (time) => {
    if (!time) return null;

    const [hours, minutes] = time.split(":").map(Number);

    if (
        Number.isNaN(hours) ||
        Number.isNaN(minutes)
    ) {
        return null;
    }

    return hours * 60 + minutes;
};

const getTimePosition = (startTime, endTime) => {
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);

    if (start === null || end === null || end <= start) {
        return null;
    }

    const visibleStart = Math.max(start, START_HOUR * 60);
    const visibleEnd = Math.min(end, END_HOUR * 60);

    if (visibleEnd <= visibleStart) {
        return null;
    }

    return {
        left: ((visibleStart - START_HOUR * 60) / 60) * HOUR_WIDTH,
        width: ((visibleEnd - visibleStart) / 60) * HOUR_WIDTH,
    };
};

const isDateInSchedule = (date, schedule) => {
    const dateString = formatDate(date);

    return (
        dateString >= schedule.effective_from &&
        (!schedule.effective_to || dateString <= schedule.effective_to)
    );
};

const getExceptionStyle = (exception) =>
    EXCEPTION_TYPES.find(
        (item) => item.value === exception.exception_type
    ) || EXCEPTION_TYPES[0];

const getBackendError = (error) => {
    const body = error?.response?.data;

    if (body?.error?.details) {
        return Object.values(body.error.details)
            .flat()
            .join(" ");
    }

    return (
        body?.error?.message ||
        body?.detail ||
        body?.message ||
        "Something went wrong. Please try again."
    );
};

// ------------------------------------------------------
// LOAD SCHEDULE BY DEPARTMENT ASSIGNMENT
// ------------------------------------------------------

const loadDepartmentSchedule = async (assignmentId) => {
    const scheduleResponse = await getDoctorSchedules();

    const schedules = getArray(scheduleResponse).filter(
        (schedule) =>
            Number(schedule.doctor_department) === Number(assignmentId) &&
            schedule.is_active
    );

    return Promise.all(
        schedules.map(async (schedule) => {
            const sessionResponse = await getDoctorScheduleSessions(
                schedule.id
            );

            const sessions = getArray(sessionResponse).filter(
                (session) => session.is_active
            );

            const sessionsWithTemplates = await Promise.all(
                sessions.map(async (session) => {
                    const templateResponse =
                        await getDoctorScheduleSlotTemplates(session.id, {
                            is_active: true,
                        });

                    return {
                        ...session,
                        slot_templates: getArray(templateResponse).filter(
                            (template) => template.is_active
                        ),
                    };
                })
            );

            return {
                ...schedule,
                sessions: sessionsWithTemplates,
            };
        })
    );
};

// ------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------

export default function DoctorSchedulingCalendar() {
    const [doctors, setDoctors] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [scheduleData, setScheduleData] = useState([]);
    const [exceptions, setExceptions] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedDate, setSelectedDate] = useState(new Date());
    const [departmentFilter, setDepartmentFilter] = useState("all");
    const [doctorSearch, setDoctorSearch] = useState("");

    const [exceptionDialogOpen, setExceptionDialogOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);

    const [formData, setFormData] = useState({
        doctor: "",
        doctor_department: "",
        start_date: formatDate(new Date()),
        end_date: formatDate(new Date()),
        exception_type: "LEAVE",
        start_time: "09:00",
        end_time: "17:00",
        reason: "",
    });

    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const weekStart = useMemo(
        () => getWeekStart(selectedDate),
        [selectedDate]
    );

    const weekDates = useMemo(
        () =>
            Array.from(
                { length: 7 },
                (_, index) => addDays(weekStart, index)
            ),
        [weekStart]
    );

    // --------------------------------------------------
    // LOAD DATA
    // --------------------------------------------------

    const fetchData = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const [
                doctorResponse,
                assignmentResponse,
                scheduleResponse,
                exceptionResponse,
            ] = await Promise.all([
                getDoctors(),
                getDoctorDepartments(),
                getDoctorSchedules(),
                getDoctorScheduleExceptions({
                    start_date: formatDate(weekStart),
                    end_date: formatDate(addDays(weekStart, 6)),
                    is_active: true,
                }),
            ]);

            const doctorList = getArray(doctorResponse).filter(
                (doctor) => doctor.is_active
            );

            const assignmentList = getArray(assignmentResponse).filter(
                (assignment) => assignment.is_active
            );

            const schedules = getArray(scheduleResponse).filter(
                (schedule) => schedule.is_active
            );

            setDoctors(doctorList);
            setAssignments(assignmentList);
            setExceptions(getArray(exceptionResponse));

            const assignmentSchedules = await Promise.all(
                assignmentList.map(async (assignment) => {
                    const departmentSchedules = schedules.filter(
                        (schedule) =>
                            Number(schedule.doctor_department) ===
                            Number(assignment.id)
                    );

                    const hydratedSchedules = await Promise.all(
                        departmentSchedules.map(async (schedule) => {
                            const sessionResponse =
                                await getDoctorScheduleSessions(schedule.id);

                            const sessions = getArray(sessionResponse).filter(
                                (session) => session.is_active
                            );

                            const hydratedSessions = await Promise.all(
                                sessions.map(async (session) => {
                                    const templateResponse =
                                        await getDoctorScheduleSlotTemplates(
                                            session.id,
                                            { is_active: true }
                                        );

                                    return {
                                        ...session,
                                        slot_templates: getArray(
                                            templateResponse
                                        ).filter(
                                            (template) => template.is_active
                                        ),
                                    };
                                })
                            );

                            return {
                                ...schedule,
                                sessions: hydratedSessions,
                            };
                        })
                    );

                    return {
                        assignment_id: assignment.id,
                        schedules: hydratedSchedules,
                    };
                })
            );

            setScheduleData(assignmentSchedules);
        } catch (err) {
            setError(getBackendError(err));
        } finally {
            setLoading(false);
        }
    }, [weekStart]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // --------------------------------------------------
    // DEPARTMENTS
    // --------------------------------------------------

    const departments = useMemo(() => {
        const map = new Map();

        assignments.forEach((assignment) => {
            const id = getDepartmentId(assignment);

            if (id !== undefined && id !== null) {
                map.set(String(id), getDepartmentName(assignment));
            }
        });

        return Array.from(map.entries()).map(([id, name]) => ({
            id,
            name,
        }));
    }, [assignments]);

    // --------------------------------------------------
    // DOCTOR ROWS
    // --------------------------------------------------

    const doctorRows = useMemo(() => {
        return doctors
            .map((doctor) => {
                const doctorAssignments = assignments.filter(
                    (assignment) =>
                        Number(getAssignmentDoctorId(assignment)) ===
                        Number(doctor.id)
                );

                return {
                    ...doctor,
                    displayName: getDoctorName(doctor),
                    photo: getDoctorPhoto(doctor),
                    assignments: doctorAssignments,
                };
            })
            .filter((doctor) => {
                if (departmentFilter !== "all") {
                    const matched = doctor.assignments.some(
                        (assignment) =>
                            String(getDepartmentId(assignment)) ===
                            departmentFilter
                    );

                    if (!matched) return false;
                }

                if (doctorSearch.trim()) {
                    return doctor.displayName
                        .toLowerCase()
                        .includes(doctorSearch.trim().toLowerCase());
                }

                return true;
            });
    }, [doctors, assignments, departmentFilter, doctorSearch]);

    // --------------------------------------------------
    // DATE NAVIGATION
    // --------------------------------------------------

    const changeWeek = (amount) => {
        setSelectedDate((current) => addDays(current, amount * 7));
    };

    const goToToday = () => setSelectedDate(new Date());

    // --------------------------------------------------
    // GET ASSIGNMENT SCHEDULES
    // --------------------------------------------------

    const getAssignmentSchedules = (assignmentId) => {
        return (
            scheduleData.find(
                (item) => Number(item.assignment_id) === Number(assignmentId)
            )?.schedules || []
        );
    };

    const getSelectedDaySessions = (assignmentId) => {
        const schedules = getAssignmentSchedules(assignmentId).filter(
            (schedule) =>
                isDateInSchedule(selectedDate, schedule)
        );

        return schedules.flatMap((schedule) =>
            (schedule.sessions || [])
                .filter(
                    (session) =>
                        Number(session.weekday) === selectedDate.getDay()
                )
                .map((session) => ({
                    ...session,
                    schedule_id: schedule.id,
                    effective_from: schedule.effective_from,
                    effective_to: schedule.effective_to,
                }))
        );
    };

    // --------------------------------------------------
    // EXCEPTIONS
    // --------------------------------------------------

    const getAssignmentExceptions = (doctorId, assignmentId) => {
        const dateString = formatDate(selectedDate);

        return exceptions.filter((exception) => {
            if (!exception.is_active) return false;

            if (Number(exception.doctor) !== Number(doctorId)) {
                return false;
            }

            // Null department means exception applies to all departments.
            if (
                exception.doctor_department !== null &&
                Number(exception.doctor_department) !== Number(assignmentId)
            ) {
                return false;
            }

            return (
                exception.start_date <= dateString &&
                exception.end_date >= dateString
            );
        });
    };

    const getExceptionPosition = (exception) => {
        if (exception.exception_type === "LEAVE") {
            return {
                left: 0,
                width: TIME_GRID_WIDTH,
            };
        }

        return getTimePosition(
            exception.start_time,
            exception.end_time
        );
    };

    // --------------------------------------------------
    // EXCEPTION FORM
    // --------------------------------------------------

    const openExceptionDialog = (doctor = null) => {
        setSelectedDoctor(doctor);

        setFormData({
            doctor: doctor ? String(doctor.id) : "",
            doctor_department: doctor?.assignments?.[0]
                ? String(doctor.assignments[0].id)
                : "",
            start_date: formatDate(selectedDate),
            end_date: formatDate(selectedDate),
            exception_type: "LEAVE",
            start_time: "09:00",
            end_time: "17:00",
            reason: "",
        });

        setFormError("");
        setExceptionDialogOpen(true);
    };

    const handleSaveException = async () => {
        setFormError("");

        if (!formData.doctor) {
            setFormError("Please select a doctor.");
            return;
        }

        if (!formData.doctor_department) {
            setFormError("Please select a doctor department.");
            return;
        }

        if (!formData.start_date || !formData.end_date) {
            setFormError("Please select the exception dates.");
            return;
        }

        if (formData.end_date < formData.start_date) {
            setFormError("End date cannot be earlier than start date.");
            return;
        }

        if (!formData.reason.trim()) {
            setFormError("Please enter a reason.");
            return;
        }

        if (formData.exception_type !== "LEAVE") {
            if (!formData.start_time || !formData.end_time) {
                setFormError("Both start time and end time are required.");
                return;
            }

            if (formData.end_time <= formData.start_time) {
                setFormError("End time must be after start time.");
                return;
            }
        }

        setSaving(true);

        try {
            const isLeave = formData.exception_type === "LEAVE";

            const payload = {
                doctor: Number(formData.doctor),
                doctor_department: Number(formData.doctor_department),
                start_date: formData.start_date,
                end_date: formData.end_date,
                exception_type: formData.exception_type,
                start_time: isLeave
                    ? null
                    : `${formData.start_time}:00`,
                end_time: isLeave
                    ? null
                    : `${formData.end_time}:00`,
                reason: formData.reason.trim(),
            };

            await createDoctorScheduleException(payload);

            setExceptionDialogOpen(false);
            await fetchData();
        } catch (err) {
            setFormError(getBackendError(err));
        } finally {
            setSaving(false);
        }
    };

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------

    return (
        <Box
            sx={{
                p: { xs: 1.5, md: 3 },
                bgcolor: "#F8FAFC",
                minHeight: "100vh",
            }}
        >
            {/* HEADER */}

            <Stack
                direction={{ xs: "column", md: "row" }}
                justifyContent="space-between"
                alignItems={{ xs: "flex-start", md: "center" }}
                spacing={2}
                mb={3}
            >
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <Box
                        sx={{
                            width: 42,
                            height: 42,
                            borderRadius: 2,
                            bgcolor: "#DBEAFE",
                            color: "#1D4ED8",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CalendarMonth />
                    </Box>

                    <Box>
                        <Typography fontSize={22} fontWeight={700} color="#0F172A">
                            Doctor Scheduling
                        </Typography>

                        <Typography fontSize={13} color="#64748B">
                            Manage working hours, appointment slots and exceptions
                        </Typography>
                    </Box>
                </Stack>

                <Stack direction="row" spacing={1}>
                    <Button
                        variant="outlined"
                        startIcon={<Refresh />}
                        onClick={fetchData}
                        sx={{ textTransform: "none" }}
                    >
                        Refresh
                    </Button>

                    <Button
                        variant="contained"
                        startIcon={<Add />}
                        onClick={() => openExceptionDialog()}
                        sx={{
                            textTransform: "none",
                            bgcolor: "#2563EB",
                            boxShadow: "none",
                        }}
                    >
                        Add Exception
                    </Button>
                </Stack>
            </Stack>

            {/* FILTERS */}

            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 2,
                    border: "1px solid #E2E8F0",
                    borderRadius: 2,
                }}
            >
                <Stack
                    direction={{ xs: "column", md: "row" }}
                    spacing={2}
                    alignItems={{ xs: "stretch", md: "center" }}
                >
                    <TextField
                        size="small"
                        label="Search doctor"
                        value={doctorSearch}
                        onChange={(event) =>
                            setDoctorSearch(event.target.value)
                        }
                        sx={{ minWidth: 220 }}
                    />

                    <FormControl size="small" sx={{ minWidth: 220 }}>
                        <InputLabel>Department</InputLabel>

                        <Select
                            label="Department"
                            value={departmentFilter}
                            onChange={(event) =>
                                setDepartmentFilter(event.target.value)
                            }
                        >
                            <MenuItem value="all">All Departments</MenuItem>

                            {departments.map((department) => (
                                <MenuItem
                                    key={department.id}
                                    value={String(department.id)}
                                >
                                    {department.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <Box flex={1} />

                    <Stack direction="row" spacing={1} alignItems="center">
                        <IconButton
                            size="small"
                            onClick={() => changeWeek(-1)}
                        >
                            <ArrowBackIosNew fontSize="small" />
                        </IconButton>

                        <Typography
                            fontSize={14}
                            fontWeight={600}
                            color="#334155"
                            minWidth={170}
                            textAlign="center"
                        >
                            {formatDisplayDate(weekDates[0])} –{" "}
                            {formatDisplayDate(weekDates[6])}
                        </Typography>

                        <IconButton
                            size="small"
                            onClick={() => changeWeek(1)}
                        >
                            <ArrowForwardIos fontSize="small" />
                        </IconButton>

                        <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Today />}
                            onClick={goToToday}
                            sx={{ textTransform: "none" }}
                        >
                            Today
                        </Button>
                    </Stack>
                </Stack>
            </Paper>

            {/* WEEK SELECTOR */}

            <Paper
                elevation={0}
                sx={{
                    display: "flex",
                    gap: 1,
                    p: 1.5,
                    mb: 2,
                    border: "1px solid #E2E8F0",
                    borderRadius: 2,
                    overflowX: "auto",
                }}
            >
                {weekDates.map((date) => {
                    const active =
                        formatDate(date) === formatDate(selectedDate);

                    return (
                        <Button
                            key={formatDate(date)}
                            onClick={() => setSelectedDate(date)}
                            sx={{
                                minWidth: 105,
                                flex: 1,
                                textTransform: "none",
                                borderRadius: 1.5,
                                bgcolor: active ? "#2563EB" : "#F8FAFC",
                                color: active ? "#FFFFFF" : "#475569",
                                "&:hover": {
                                    bgcolor: active ? "#1D4ED8" : "#E2E8F0",
                                },
                            }}
                        >
                            <Box>
                                <Typography fontSize={12}>
                                    {WEEKDAYS[date.getDay()].slice(0, 3)}
                                </Typography>

                                <Typography fontSize={18} fontWeight={700}>
                                    {date.getDate()}
                                </Typography>
                            </Box>
                        </Button>
                    );
                })}
            </Paper>

            {/* LEGEND */}

            <Stack
                direction="row"
                flexWrap="wrap"
                gap={1.5}
                mb={2}
                alignItems="center"
            >
                <Typography fontSize={12} fontWeight={600} color="#64748B">
                    LEGEND
                </Typography>

                <Chip
                    size="small"
                    label="Scheduled Session"
                    sx={{ bgcolor: "#E0F2FE", color: "#075985" }}
                />

                <Chip
                    size="small"
                    label="Appointment Slot"
                    sx={{ bgcolor: "#DBEAFE", color: "#1D4ED8" }}
                />

                <Chip
                    size="small"
                    label="Leave"
                    sx={{ bgcolor: "#FEE2E2", color: "#B91C1C" }}
                />

                <Chip
                    size="small"
                    label="Unavailable"
                    sx={{ bgcolor: "#FCE7F3", color: "#BE185D" }}
                />

                <Chip
                    size="small"
                    label="Modified Hours"
                    sx={{ bgcolor: "#FEF3C7", color: "#92400E" }}
                />
            </Stack>

            {/* CALENDAR */}

            <Paper
                elevation={0}
                sx={{
                    border: "1px solid #E2E8F0",
                    borderRadius: 2,
                    overflow: "hidden",
                }}
            >
                {loading ? (
                    <Box
                        sx={{
                            minHeight: 300,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <CircularProgress size={30} />
                    </Box>
                ) : error ? (
                    <Box p={3}>
                        <Alert severity="error">{error}</Alert>
                    </Box>
                ) : doctorRows.length === 0 ? (
                    <Box p={4} textAlign="center">
                        <Typography fontWeight={600} color="#475569">
                            No doctors found
                        </Typography>

                        <Typography fontSize={13} color="#94A3B8">
                            Try changing the search or department filter.
                        </Typography>
                    </Box>
                ) : (
                    <Box sx={{ overflowX: "auto" }}>
                        <Box sx={{ minWidth: 1260 }}>
                            {/* TIME HEADER */}

                            <Stack
                                direction="row"
                                sx={{
                                    bgcolor: "#F8FAFC",
                                    borderBottom: "1px solid #E2E8F0",
                                }}
                            >
                                <Box
                                    sx={{
                                        width: 280,
                                        flexShrink: 0,
                                        p: 2,
                                        borderRight: "1px solid #E2E8F0",
                                    }}
                                >
                                    <Typography
                                        fontSize={13}
                                        fontWeight={700}
                                        color="#334155"
                                    >
                                        Doctors / Departments
                                    </Typography>

                                    <Typography fontSize={11} color="#94A3B8">
                                        {doctorRows.length} doctors
                                    </Typography>
                                </Box>

                                <Box
                                    sx={{
                                        display: "flex",
                                        width: TIME_GRID_WIDTH,
                                    }}
                                >
                                    {Array.from(
                                        { length: END_HOUR - START_HOUR },
                                        (_, index) => START_HOUR + index
                                    ).map((hour) => (
                                        <Box
                                            key={hour}
                                            sx={{
                                                width: HOUR_WIDTH,
                                                flexShrink: 0,
                                                p: 1,
                                                borderRight: "1px solid #E2E8F0",
                                            }}
                                        >
                                            <Typography
                                                fontSize={11}
                                                fontWeight={600}
                                                color="#64748B"
                                            >
                                                {formatTime(hour)}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Box>
                            </Stack>

                            {/* DOCTOR ROWS */}

                            {doctorRows.map((doctor) => (
                                <Box key={doctor.id}>
                                    {doctor.assignments.map((assignment) => {
                                        const sessions =
                                            getSelectedDaySessions(
                                                assignment.id
                                            );

                                        const doctorExceptions =
                                            getAssignmentExceptions(
                                                doctor.id,
                                                assignment.id
                                            );

                                        return (
                                            <Stack
                                                key={assignment.id}
                                                direction="row"
                                                sx={{
                                                    minHeight: 100,
                                                    borderBottom:
                                                        "1px solid #E2E8F0",
                                                    "&:hover": {
                                                        bgcolor: "#FAFCFF",
                                                    },
                                                }}
                                            >
                                                {/* DOCTOR / DEPARTMENT */}

                                                <Box
                                                    sx={{
                                                        width: 280,
                                                        flexShrink: 0,
                                                        p: 1.5,
                                                        borderRight:
                                                            "1px solid #E2E8F0",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1.5,
                                                    }}
                                                >
                                                    <Avatar
                                                        src={doctor.photo}
                                                        alt={doctor.displayName}
                                                        sx={{
                                                            width: 42,
                                                            height: 42,
                                                            bgcolor: "#DBEAFE",
                                                            color: "#1D4ED8",
                                                            fontSize: 14,
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        {doctor.displayName
                                                            .split(" ")
                                                            .map(
                                                                (word) =>
                                                                    word[0]
                                                            )
                                                            .slice(0, 2)
                                                            .join("")
                                                            .toUpperCase()}
                                                    </Avatar>

                                                    <Box flex={1} minWidth={0}>
                                                        <Typography
                                                            fontSize={13}
                                                            fontWeight={700}
                                                            color="#0F172A"
                                                            noWrap
                                                        >
                                                            {doctor.displayName}
                                                        </Typography>

                                                        <Typography
                                                            fontSize={11}
                                                            color="#64748B"
                                                            noWrap
                                                        >
                                                            {getDepartmentName(
                                                                assignment
                                                            )}
                                                        </Typography>

                                                        <Button
                                                            size="small"
                                                            onClick={() =>
                                                                openExceptionDialog(
                                                                    doctor
                                                                )
                                                            }
                                                            startIcon={
                                                                <EventBusy />
                                                            }
                                                            sx={{
                                                                mt: 0.5,
                                                                p: 0,
                                                                minWidth: 0,
                                                                fontSize: 10,
                                                                textTransform:
                                                                    "none",
                                                            }}
                                                        >
                                                            Add exception
                                                        </Button>
                                                    </Box>
                                                </Box>

                                                {/* TIME GRID */}

                                                <Box
                                                    sx={{
                                                        position: "relative",
                                                        width: TIME_GRID_WIDTH,
                                                        flexShrink: 0,
                                                        minHeight: 100,
                                                        display: "flex",
                                                    }}
                                                >
                                                    {Array.from(
                                                        {
                                                            length:
                                                                END_HOUR -
                                                                START_HOUR,
                                                        },
                                                        (_, index) => index
                                                    ).map((hour) => (
                                                        <Box
                                                            key={hour}
                                                            sx={{
                                                                width: HOUR_WIDTH,
                                                                height: "100%",
                                                                flexShrink: 0,
                                                                borderRight:
                                                                    "1px solid #F1F5F9",
                                                                bgcolor:
                                                                    hour % 2 === 0
                                                                        ? "#FFFFFF"
                                                                        : "#FAFCFF",
                                                            }}
                                                        />
                                                    ))}

                                                    {/* SESSIONS AND SLOT TEMPLATES */}

                                                    {sessions.map((session) => {
                                                        const sessionPosition =
                                                            getTimePosition(
                                                                session.start_time,
                                                                session.end_time
                                                            );

                                                        if (!sessionPosition) {
                                                            return null;
                                                        }

                                                        return (
                                                            <Box
                                                                key={session.id}
                                                                sx={{
                                                                    position:
                                                                        "absolute",
                                                                    top: 10,
                                                                    left:
                                                                        sessionPosition.left,
                                                                    width:
                                                                        sessionPosition.width,
                                                                    height: 78,
                                                                    bgcolor:
                                                                        "#E0F2FE",
                                                                    border:
                                                                        "1px solid #7DD3FC",
                                                                    borderRadius:
                                                                        1.5,
                                                                    overflow:
                                                                        "hidden",
                                                                    zIndex: 1,
                                                                }}
                                                            >
                                                                <Tooltip
                                                                    title={`Session ${formatApiTime(
                                                                        session.start_time
                                                                    )} – ${formatApiTime(
                                                                        session.end_time
                                                                    )} | ${session.slot_generation_mode}`}
                                                                >
                                                                    <Box
                                                                        sx={{
                                                                            px: 1,
                                                                            py: 0.5,
                                                                        }}
                                                                    >
                                                                        <Typography
                                                                            fontSize={
                                                                                10
                                                                            }
                                                                            fontWeight={
                                                                                700
                                                                            }
                                                                            color="#075985"
                                                                        >
                                                                            {formatApiTime(
                                                                                session.start_time
                                                                            )}{" "}
                                                                            –{" "}
                                                                            {formatApiTime(
                                                                                session.end_time
                                                                            )}
                                                                        </Typography>

                                                                        <Typography
                                                                            fontSize={
                                                                                9
                                                                            }
                                                                            color="#0369A1"
                                                                        >
                                                                            {
                                                                                session.slot_generation_mode
                                                                            }
                                                                            {session.interval_minutes
                                                                                ? ` · ${session.interval_minutes} min`
                                                                                : ""}
                                                                        </Typography>
                                                                    </Box>
                                                                </Tooltip>

                                                                {/* SLOT TEMPLATES */}

                                                                {session.slot_templates.map(
                                                                    (
                                                                        template,
                                                                        index
                                                                    ) => {
                                                                        const slotStart =
                                                                            timeToMinutes(
                                                                                template.start_time
                                                                            );

                                                                        const sessionStart =
                                                                            timeToMinutes(
                                                                                session.start_time
                                                                            );

                                                                        const sessionEnd =
                                                                            timeToMinutes(
                                                                                session.end_time
                                                                            );

                                                                        if (
                                                                            slotStart ===
                                                                            null ||
                                                                            slotStart <
                                                                            sessionStart ||
                                                                            slotStart >=
                                                                            sessionEnd
                                                                        ) {
                                                                            return null;
                                                                        }

                                                                        const position =
                                                                            getTimePosition(
                                                                                template.start_time,
                                                                                `${String(
                                                                                    Math.floor(
                                                                                        slotStart +
                                                                                        (session.interval_minutes ||
                                                                                            15)
                                                                                    ) /
                                                                                    60
                                                                                ).padStart(
                                                                                    2,
                                                                                    "0"
                                                                                )}:${String(
                                                                                    (slotStart +
                                                                                        (session.interval_minutes ||
                                                                                            15)) %
                                                                                    60
                                                                                ).padStart(
                                                                                    2,
                                                                                    "0"
                                                                                )}:00`
                                                                            );

                                                                        if (
                                                                            !position
                                                                        ) {
                                                                            return null;
                                                                        }

                                                                        const color =
                                                                            SLOT_COLORS[
                                                                            index %
                                                                            SLOT_COLORS.length
                                                                            ];

                                                                        return (
                                                                            <Tooltip
                                                                                key={
                                                                                    template.id
                                                                                }
                                                                                title={`Appointment type ID: ${template.appointment_type} | ${formatApiTime(
                                                                                    template.start_time
                                                                                )}`}
                                                                            >
                                                                                <Box
                                                                                    sx={{
                                                                                        position:
                                                                                            "absolute",
                                                                                        top: 33,
                                                                                        left:
                                                                                            position.left -
                                                                                            sessionPosition.left,
                                                                                        width:
                                                                                            Math.min(
                                                                                                position.width,
                                                                                                sessionPosition.width
                                                                                            ),
                                                                                        height: 38,
                                                                                        bgcolor:
                                                                                            color.background,
                                                                                        color:
                                                                                            color.color,
                                                                                        border:
                                                                                            `1px solid ${color.border}`,
                                                                                        borderRadius:
                                                                                            1,
                                                                                        display:
                                                                                            "flex",
                                                                                        alignItems:
                                                                                            "center",
                                                                                        justifyContent:
                                                                                            "center",
                                                                                        overflow:
                                                                                            "hidden",
                                                                                        px: 0.5,
                                                                                        cursor:
                                                                                            "pointer",
                                                                                    }}
                                                                                >
                                                                                    <Typography
                                                                                        fontSize={
                                                                                            9
                                                                                        }
                                                                                        fontWeight={
                                                                                            700
                                                                                        }
                                                                                        noWrap
                                                                                    >
                                                                                        {formatApiTime(
                                                                                            template.start_time
                                                                                        )}
                                                                                    </Typography>
                                                                                </Box>
                                                                            </Tooltip>
                                                                        );
                                                                    }
                                                                )}
                                                            </Box>
                                                        );
                                                    })}

                                                    {/* EXCEPTIONS */}

                                                    {doctorExceptions.map(
                                                        (exception) => {
                                                            const style =
                                                                getExceptionStyle(
                                                                    exception
                                                                );

                                                            const position =
                                                                getExceptionPosition(
                                                                    exception
                                                                );

                                                            if (!position) {
                                                                return null;
                                                            }

                                                            return (
                                                                <Tooltip
                                                                    key={
                                                                        exception.id
                                                                    }
                                                                    title={`${style.label}: ${exception.reason} (${exception.start_date} – ${exception.end_date})`}
                                                                >
                                                                    <Box
                                                                        sx={{
                                                                            position:
                                                                                "absolute",
                                                                            top: 10,
                                                                            left:
                                                                                position.left,
                                                                            width:
                                                                                position.width,
                                                                            height: 78,
                                                                            bgcolor:
                                                                                style.color,
                                                                            color:
                                                                                style.text,
                                                                            borderRadius:
                                                                                1.5,
                                                                            border:
                                                                                `1px solid ${style.text}40`,
                                                                            display:
                                                                                "flex",
                                                                            alignItems:
                                                                                "center",
                                                                            px: 1,
                                                                            overflow:
                                                                                "hidden",
                                                                            cursor:
                                                                                "pointer",
                                                                            zIndex: 5,
                                                                        }}
                                                                    >
                                                                        <Typography
                                                                            fontSize={
                                                                                11
                                                                            }
                                                                            fontWeight={
                                                                                700
                                                                            }
                                                                            noWrap
                                                                        >
                                                                            {style.label}
                                                                            {exception.exception_type !==
                                                                                "LEAVE" &&
                                                                                ` · ${formatApiTime(
                                                                                    exception.start_time
                                                                                )} – ${formatApiTime(
                                                                                    exception.end_time
                                                                                )}`}
                                                                        </Typography>
                                                                    </Box>
                                                                </Tooltip>
                                                            );
                                                        }
                                                    )}

                                                    {/* ADD EXCEPTION */}

                                                    <Tooltip title="Add schedule exception">
                                                        <IconButton
                                                            size="small"
                                                            onClick={() =>
                                                                openExceptionDialog(
                                                                    doctor
                                                                )
                                                            }
                                                            sx={{
                                                                position:
                                                                    "absolute",
                                                                right: 4,
                                                                bottom: 4,
                                                                zIndex: 6,
                                                                bgcolor:
                                                                    "#FFFFFF",
                                                                border:
                                                                    "1px solid #E2E8F0",
                                                                width: 25,
                                                                height: 25,
                                                            }}
                                                        >
                                                            <Add
                                                                sx={{
                                                                    fontSize: 15,
                                                                }}
                                                            />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Box>
                                            </Stack>
                                        );
                                    })}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}
            </Paper>

            <Typography fontSize={11} color="#94A3B8" mt={1.5}>
                Sessions are displayed from active doctor schedules and
                appointment slots from active slot templates. Exceptions are
                displayed for the selected date and department.
            </Typography>

            {/* EXCEPTION DIALOG */}

            <Dialog
                open={exceptionDialogOpen}
                onClose={() => !saving && setExceptionDialogOpen(false)}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>
                    <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                    >
                        <Box>
                            <Typography fontSize={18} fontWeight={700}>
                                Add Schedule Exception
                            </Typography>

                            <Typography fontSize={12} color="#64748B">
                                Mark leave, unavailable dates, or modified hours
                            </Typography>
                        </Box>

                        <IconButton
                            size="small"
                            onClick={() => !saving && setExceptionDialogOpen(false)}
                        >
                            <Close />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <Divider />

                <DialogContent>
                    <Stack spacing={2.5} mt={1}>
                        {formError && (
                            <Alert severity="error">{formError}</Alert>
                        )}

                        <FormControl fullWidth size="small">
                            <InputLabel>Doctor</InputLabel>

                            <Select
                                label="Doctor"
                                value={formData.doctor}
                                onChange={(event) => {
                                    const doctorId = event.target.value;

                                    const doctor = doctorRows.find(
                                        (item) =>
                                            String(item.id) ===
                                            String(doctorId)
                                    );

                                    setSelectedDoctor(doctor || null);

                                    setFormData((current) => ({
                                        ...current,
                                        doctor: String(doctorId),
                                        doctor_department:
                                            doctor?.assignments?.[0]
                                                ? String(
                                                    doctor.assignments[0].id
                                                )
                                                : "",
                                    }));
                                }}
                            >
                                {doctors.map((doctor) => (
                                    <MenuItem
                                        key={doctor.id}
                                        value={String(doctor.id)}
                                    >
                                        {getDoctorName(doctor)}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth size="small">
                            <InputLabel>Doctor Department</InputLabel>

                            <Select
                                label="Doctor Department"
                                value={formData.doctor_department}
                                onChange={(event) =>
                                    setFormData((current) => ({
                                        ...current,
                                        doctor_department: event.target.value,
                                    }))
                                }
                            >
                                {(selectedDoctor?.assignments || []).map(
                                    (assignment) => (
                                        <MenuItem
                                            key={assignment.id}
                                            value={String(assignment.id)}
                                        >
                                            {getDepartmentName(assignment)}
                                        </MenuItem>
                                    )
                                )}
                            </Select>
                        </FormControl>

                        <FormControl fullWidth size="small">
                            <InputLabel>Exception Type</InputLabel>

                            <Select
                                label="Exception Type"
                                value={formData.exception_type}
                                onChange={(event) =>
                                    setFormData((current) => ({
                                        ...current,
                                        exception_type: event.target.value,
                                    }))
                                }
                            >
                                {EXCEPTION_TYPES.map((type) => (
                                    <MenuItem
                                        key={type.value}
                                        value={type.value}
                                    >
                                        {type.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>

                        <Stack direction="row" spacing={2}>
                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                label="Start Date"
                                slotProps={{
                                    inputLabel: { shrink: true },
                                }}
                                value={formData.start_date}
                                onChange={(event) =>
                                    setFormData((current) => ({
                                        ...current,
                                        start_date: event.target.value,
                                    }))
                                }
                            />

                            <TextField
                                fullWidth
                                size="small"
                                type="date"
                                label="End Date"
                                slotProps={{
                                    inputLabel: { shrink: true },
                                }}
                                value={formData.end_date}
                                onChange={(event) =>
                                    setFormData((current) => ({
                                        ...current,
                                        end_date: event.target.value,
                                    }))
                                }
                            />
                        </Stack>

                        {formData.exception_type !== "LEAVE" && (
                            <Stack direction="row" spacing={2}>
                                <TextField
                                    fullWidth
                                    size="small"
                                    type="time"
                                    label="Start Time"
                                    slotProps={{
                                        inputLabel: { shrink: true },
                                    }}
                                    value={formData.start_time}
                                    onChange={(event) =>
                                        setFormData((current) => ({
                                            ...current,
                                            start_time: event.target.value,
                                        }))
                                    }
                                />

                                <TextField
                                    fullWidth
                                    size="small"
                                    type="time"
                                    label="End Time"
                                    slotProps={{
                                        inputLabel: { shrink: true },
                                    }}
                                    value={formData.end_time}
                                    onChange={(event) =>
                                        setFormData((current) => ({
                                            ...current,
                                            end_time: event.target.value,
                                        }))
                                    }
                                />
                            </Stack>
                        )}

                        <TextField
                            fullWidth
                            size="small"
                            multiline
                            minRows={3}
                            label="Reason"
                            placeholder="Enter the reason for this exception"
                            value={formData.reason}
                            onChange={(event) =>
                                setFormData((current) => ({
                                    ...current,
                                    reason: event.target.value,
                                }))
                            }
                        />
                    </Stack>
                </DialogContent>

                <DialogActions sx={{ px: 3, pb: 2.5 }}>
                    <Button
                        onClick={() => setExceptionDialogOpen(false)}
                        disabled={saving}
                        sx={{ textTransform: "none" }}
                    >
                        Cancel
                    </Button>

                    <Button
                        variant="contained"
                        onClick={handleSaveException}
                        disabled={saving}
                        sx={{ textTransform: "none", boxShadow: "none" }}
                    >
                        {saving ? "Saving..." : "Save Exception"}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
