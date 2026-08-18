import type { QueryClient } from "@tanstack/react-query";

import { registerGoalMutations } from "@/modules/goals/queries";
import { registerHabitMutations } from "@/modules/habits/queries";
import { registerNoteMutations } from "@/modules/notes/queries";
import { registerTaskMutations } from "@/modules/tasks/queries";

/**
 * Installs every offline-capable mutation on the client.
 *
 * Order matters relative to hydration, not between modules: this must run
 * *before* the persister restores the mutation cache, or a mutation queued in
 * a previous session rehydrates with no function to call and is silently
 * dropped. The query provider calls it during client construction for exactly
 * that reason.
 */
export function registerMutationDefaults(queryClient: QueryClient): void {
  registerTaskMutations(queryClient);
  registerNoteMutations(queryClient);
  registerGoalMutations(queryClient);
  registerHabitMutations(queryClient);
}
