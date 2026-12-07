import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import RoleUsers from "./RoleUsers";

export default function SuperAdminUsers() {
  return (
    <RoleUsers
      title="Super Admin"
      roleFilter="super_admin"
      icon={<ShieldRoundedIcon />}
      color="#1d4ed8"
    />
  );
}
