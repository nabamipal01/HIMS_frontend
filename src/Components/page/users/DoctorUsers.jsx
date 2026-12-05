import MedicalServicesRoundedIcon from "@mui/icons-material/MedicalServicesRounded";
import RoleUsers from "./RoleUsers";
export default function DoctorUsers() {
  return <RoleUsers title="Doctors" roleFilter="doctor" icon={<MedicalServicesRoundedIcon />} color="#2563eb" />;
}
