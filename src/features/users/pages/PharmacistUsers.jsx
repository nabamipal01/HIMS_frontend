import MedicationRoundedIcon from "@mui/icons-material/MedicationRounded";
import RoleUsers from "./RoleUsers";
export default function PharmacistUsers() {
  return <RoleUsers title="Pharmacists" roleFilter="pharmacist" icon={<MedicationRoundedIcon />} color="#d97706" />;
}
