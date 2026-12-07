import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import RoleUsers from "./RoleUsers";
export default function LabUsers() {
  return <RoleUsers title="Lab Technicians" roleFilter="lab_tech" icon={<ScienceRoundedIcon />} color="#7c3aed" />;
}
