import { History } from "lucide-react-native";

import { ComingSoon } from "@/components/shared/ComingSoon";

export default function Timeline() {
  return (
    <ComingSoon
      title="Timeline"
      description="A unified activity history of everything you do — journal entries, habits, tasks, and milestones in one stream."
      icon={History}
    />
  );
}