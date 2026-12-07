import MonitorHeartRoundedIcon from "@mui/icons-material/MonitorHeartRounded";
import RoleUsers from "./RoleUsers";
export default function NurseUsers() {
  return <RoleUsers title="Nurses" roleFilter="nurse" icon={<MonitorHeartRoundedIcon />} color="#059669" />;
}
