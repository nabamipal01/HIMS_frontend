import DeskRoundedIcon from "@mui/icons-material/DeskRounded";
import RoleUsers from "./RoleUsers";

export default function FrontDeskUsers() {
  return <RoleUsers title="Front Desk Staff" roleFilter="front_desk_operator" icon={<DeskRoundedIcon />} color="#0891b2" />;
}
