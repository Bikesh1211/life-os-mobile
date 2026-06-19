import { Coins } from "lucide-react-native";

import { ComingSoon } from "@/components/shared/ComingSoon";

export default function Finance() {
  return (
    <ComingSoon
      title="Finance"
      description="Track accounts, transactions, budgets, and subscriptions. Your financial overview is on the way."
      icon={Coins}
    />
  );
}