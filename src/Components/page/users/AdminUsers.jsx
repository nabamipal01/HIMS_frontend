import AdminPanelSettingsRoundedIcon from "@mui/icons-material/AdminPanelSettingsRounded";
import RoleUsers from "./RoleUsers";

export default function AdminUsers() {
  return (
    <RoleUsers
      title="Admin"
      roleFilter="admin"
      icon={<AdminPanelSettingsRoundedIcon />}
      color="#475569"
    />
  );
}
