import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RoleUsers from "./RoleUsers";
export default function BillingUsers() {
  return <RoleUsers title="Billing Officers" roleFilter="billing" icon={<ReceiptLongRoundedIcon />} color="#dc2626" />;
}
