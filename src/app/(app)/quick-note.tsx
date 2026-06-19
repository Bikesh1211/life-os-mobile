import { Zap } from "lucide-react-native";

import { ComingSoon } from "@/components/shared/ComingSoon";

export default function QuickNote() {
  return (
    <ComingSoon
      title="Quick Note"
      description="Capture ideas in one tap. Your fastest path from thought to saved note."
      icon={Zap}
    />
  );
}