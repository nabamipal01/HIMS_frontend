
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  LinearProgress,
} from "@mui/material";

import {
  PeopleAltRounded,
  CalendarMonthRounded,
  BedRounded,
  MedicalServicesRounded,
  TrendingUpRounded,
  MoreVertRounded,
} from "@mui/icons-material";

import { useAuth } from "../../auth/AuthContext";

const stats = [
  {
    title: "Total Patients",
    value: "1,284",
    change: "+12.5%",
    sub: "vs last month",
    icon: <PeopleAltRounded sx={{ fontSize: 22 }} />,
    gradient: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
    light: "#eff6ff",
    color: "#2563eb",
  },
  {
    title: "Appointments",
    value: "86",
    change: "+8.2%",
    sub: "vs last month",
    icon: <CalendarMonthRounded sx={{ fontSize: 22 }} />,
    gradient: "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
    light: "#f5f3ff",
    color: "#7c3aed",
  },
  {
    title: "Available Beds",
    value: "42",
    change: "68% occupied",
    sub: "of 132 total",
    icon: <BedRounded sx={{ fontSize: 22 }} />,
    gradient: "linear-gradient(135deg, #0891b2 0%, #0e7490 100%)",
    light: "#ecfeff",
    color: "#0891b2",
  },
  {
    title: "Active Doctors",
    value: "54",
    change: "On staff",
    sub: "across departments",
    icon: <MedicalServicesRounded sx={{ fontSize: 22 }} />,
    gradient: "linear-gradient(135deg, #059669 0%, #047857 100%)",
    light: "#ecfdf5",
    color: "#059669",
  },
];

const appointments = [
  {
    id: "PT-1001",
    patient: "Aarav Sharma",
    department: "Cardiology",
    doctor: "Dr. Mehta",
    time: "09:00 AM",
    status: "Completed",
  },
  {
    id: "PT-1002",
    patient: "Priya Patel",
    department: "Neurology",
    doctor: "Dr. Singh",
    time: "10:30 AM",
    status: "In Progress",
  },
  {
    id: "PT-1003",
    patient: "Rahul Das",
    department: "Orthopedics",
    doctor: "Dr. Roy",
    time: "11:15 AM",
    status: "Scheduled",
  },
  {
    id: "PT-1004",
    patient: "Ananya Gupta",
    department: "Pediatrics",
    doctor: "Dr. Bose",
    time: "12:00 PM",
    status: "Scheduled",
  },
  {
    id: "PT-1005",
    patient: "Rohan Verma",
    department: "General Medicine",
    doctor: "Dr. Das",
    time: "01:30 PM",
    status: "Cancelled",
  },
];

const admissions = [
  { day: "Mon", patients: 28 },
  { day: "Tue", patients: 42 },
  { day: "Wed", patients: 35 },
  { day: "Thu", patients: 58 },
  { day: "Fri", patients: 46 },
  { day: "Sat", patients: 68 },
  { day: "Sun", patients: 51 },
];

const departments = [
  { name: "Cardiology", patients: 320, color: "#2563eb", pct: 85 },
  { name: "Neurology", patients: 215, color: "#7c3aed", pct: 65 },
  { name: "Orthopedics", patients: 180, color: "#0891b2", pct: 55 },
  { name: "Pediatrics", patients: 290, color: "#059669", pct: 75 },
  { name: "General Medicine", patients: 279, color: "#d97706", pct: 70 },
];

const statusConfig = {
  Completed: {
    bgcolor: "#f0fdf4",
    textcolor: "#16a34a",
  },
  "In Progress": {
    bgcolor: "#eff6ff",
    textcolor: "#2563eb",
  },
  Scheduled: {
    bgcolor: "#f8fafc",
    textcolor: "#475569",
  },
  Cancelled: {
    bgcolor: "#fef2f2",
    textcolor: "#dc2626",
  },
};

export default function Dashboard() {
  const { user } = useAuth();

  const name = user?.full_name || user?.name || "Admin";

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const maxAdmissions = Math.max(
    ...admissions.map((item) => item.patients)
  );

  return (
    <Box>
      {/* Welcome */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        sx={{
          justifyContent: "space-between",
          alignItems: { sm: "center" },
          mb: 3,
          mt: 2,
        }}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#0f172a",
              mt: 5,
            }}
          >
            {greeting}, {name}
          </Typography>
        </Box>

        <Chip
          label={today}
          sx={{
            bgcolor: "#fff",
            border: "1px solid #e2e8f0",
            fontWeight: 500,
            fontSize: 12,
            mt: { xs: 1.5, sm: 0 },
          }}
        />
      </Stack>

      {/* Stat Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "repeat(1, minmax(0, 1fr))",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
          gap: 2.5,
          mb: 3,
          mt: 5,
        }}
      >
        {stats.map((s) => (
          <Card
            key={s.title}
            elevation={0}
            sx={{
              borderRadius: 3,
              border: "1px solid #f1f5f9",
              overflow: "hidden",
              transition: "transform 0.2s, box-shadow 0.2s",
              "&:hover": {
                transform: "translateY(-2px)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
              },
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    sx={{
                      fontSize: 12.5,
                      fontWeight: 500,
                      color: "#64748b",
                      mb: 1,
                    }}
                  >
                    {s.title}
                  </Typography>

                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 800,
                      color: "#0f172a",
                      lineHeight: 1,
                    }}
                  >
                    {s.value}
                  </Typography>
                </Box>

                <Avatar
                  variant="rounded"
                  sx={{
                    width: 35,
                    height: 30,
                    flexShrink: 0,
                    background: s.gradient,
                    borderRadius: 2.5,
                    boxShadow: `0 4px 12px ${s.color}40`,
                    ml: "20px",
                  }}
                >
                  {s.icon}
                </Avatar>
              </Stack>

              <Stack
                direction="row"
                spacing={0.5}
                sx={{
                  alignItems: "center",
                  mt: 2,
                }}
              >
                <Stack
                  direction="row"
                  spacing={0.3}
                  sx={{
                    alignItems: "center",
                    bgcolor: s.light,
                    color: s.color,
                    px: 0.8,
                    py: 0.3,
                    borderRadius: 1,
                  }}
                >
                  <TrendingUpRounded sx={{ fontSize: 13 }} />

                  <Typography
                    sx={{
                      fontSize: 11.5,
                      fontWeight: 700,
                    }}
                  >
                    {s.change}
                  </Typography>
                </Stack>

                <Typography
                  sx={{
                    fontSize: 11.5,
                    color: "#94a3b8",
                  }}
                >
                  {s.sub}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Charts Row */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "1.6fr 1fr",
          },
          gap: 2.5,
          mb: 3,
        }}
      >
        {/* Weekly Admissions */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #f1f5f9",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                mb: 0.5,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  Weekly Admissions
                </Typography>

                <Typography
                  sx={{
                    fontSize: 12.5,
                    color: "#94a3b8",
                  }}
                >
                  Patient admissions over the last 7 days
                </Typography>
              </Box>

              <Chip
                label="This week"
                size="small"
                sx={{
                  bgcolor: "#eff6ff",
                  color: "#2563eb",
                  fontWeight: 600,
                  fontSize: 11,
                }}
              />
            </Stack>

            <Box
              sx={{
                height: 200,
                display: "flex",
                alignItems: "flex-end",
                gap: 1,
                mt: 3,
                px: 1,
                borderBottom: "2px solid #f1f5f9",
              }}
            >
              {admissions.map((item) => {
                const pct = (item.patients / 75) * 100;
                const isMax = item.patients === maxAdmissions;

                return (
                  <Box
                    key={item.day}
                    sx={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 0.5,
                      height: "100%",
                      justifyContent: "flex-end",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 10.5,
                        fontWeight: 600,
                        color: isMax ? "#2563eb" : "#94a3b8",
                      }}
                    >
                      {item.patients}
                    </Typography>

                    <Box
                      sx={{
                        width: "60%",
                        maxWidth: 36,
                        height: `${pct}%`,
                        minHeight: 6,
                        borderRadius: "6px 6px 0 0",
                        background: isMax
                          ? "linear-gradient(180deg,#3b82f6,#1d4ed8)"
                          : "linear-gradient(180deg,#bfdbfe,#93c5fd)",
                        transition: "height 0.3s",
                      }}
                    />

                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "#94a3b8",
                        mt: 0.5,
                      }}
                    >
                      {item.day}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </CardContent>
        </Card>

        {/* Department Breakdown */}
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: "1px solid #f1f5f9",
          }}
        >
          <CardContent sx={{ p: 3 }}>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#0f172a",
                mb: 0.5,
              }}
            >
              Department Load
            </Typography>

            <Typography
              sx={{
                fontSize: 12.5,
                color: "#94a3b8",
                mb: 2.5,
              }}
            >
              Patients by department
            </Typography>

            <Stack spacing={2}>
              {departments.map((d) => (
                <Box key={d.name}>
                  <Stack
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                      mb: 0.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 12.5,
                        fontWeight: 500,
                        color: "#334155",
                      }}
                    >
                      {d.name}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: d.color,
                      }}
                    >
                      {d.patients}
                    </Typography>
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={d.pct}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: "#f1f5f9",
                      "& .MuiLinearProgress-bar": {
                        borderRadius: 3,
                        bgcolor: d.color,
                      },
                    }}
                  />
                </Box>
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Box>

      {/* Appointments Table */}
      <Paper
        elevation={0}
        sx={{
          borderRadius: 3,
          border: "1px solid #f1f5f9",
          overflow: "hidden",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          sx={{
            justifyContent: "space-between",
            alignItems: { sm: "center" },
            px: 3,
            py: 2.5,
          }}
        >
          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: "#0f172a",
              }}
            >
              Recent Appointments
            </Typography>

            <Typography
              sx={{
                fontSize: 12.5,
                color: "#94a3b8",
              }}
            >
              Overview of today's scheduled visits
            </Typography>
          </Box>

          <Button
            variant="outlined"
            size="small"
            sx={{
              textTransform: "none",
              borderRadius: 2,
              borderColor: "#e2e8f0",
              color: "#2563eb",
              fontWeight: 600,
              mt: { xs: 1.5, sm: 0 },
              "&:hover": {
                borderColor: "#2563eb",
                bgcolor: "#eff6ff",
              },
            }}
          >
            View All
          </Button>
        </Stack>

        <Divider sx={{ borderColor: "#f1f5f9" }} />

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {[
                  "Patient ID",
                  "Patient",
                  "Department",
                  "Doctor",
                  "Time",
                  "Status",
                  "",
                ].map((h, index) => (
                  <TableCell
                    key={`${h}-${index}`}
                    sx={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#64748b",
                      py: 1.5,
                      borderColor: "#f1f5f9",
                    }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {appointments.map((a) => {
                const sc =
                  statusConfig[a.status] || statusConfig.Scheduled;

                return (
                  <TableRow
                    key={a.id}
                    hover
                    sx={{
                      "&:hover": {
                        bgcolor: "#f8fafc",
                      },
                      "& td": {
                        borderColor: "#f1f5f9",
                        py: 1.5,
                      },
                    }}
                  >
                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: "#64748b",
                        }}
                      >
                        {a.id}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={1.2}
                        sx={{ alignItems: "center" }}
                      >
                        <Avatar
                          sx={{
                            width: 32,
                            height: 32,
                            fontSize: 12,
                            fontWeight: 700,
                            bgcolor: "#eff6ff",
                            color: "#2563eb",
                          }}
                        >
                          {a.patient.charAt(0)}
                        </Avatar>

                        <Typography
                          sx={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: "#0f172a",
                          }}
                        >
                          {a.patient}
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: "#475569",
                        }}
                      >
                        {a.department}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: "#475569",
                        }}
                      >
                        {a.doctor}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        sx={{
                          fontSize: 13,
                          color: "#475569",
                        }}
                      >
                        {a.time}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          px: 1.2,
                          py: 0.4,
                          borderRadius: 1.5,
                          bgcolor: sc.bgcolor,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: 11.5,
                            fontWeight: 700,
                            color: sc.textcolor,
                          }}
                        >
                          {a.status}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell align="right">
                      <IconButton
                        size="small"
                        sx={{ color: "#94a3b8" }}
                      >
                        <MoreVertRounded fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Footer */}
      <Typography
        sx={{
          fontSize: 12,
          color: "#cbd5e1",
          textAlign: "center",
          mt: 3,
          mb: 1,
        }}
      >
        Hospital Information Management System · {new Date().getFullYear()}
      </Typography>
    </Box>
  );
}
