import { useMemo } from "react";

import { useSession } from "@/core/auth/use-session";

import type { ProfileData } from "./_types";

function buildStubProfile(session: ReturnType<typeof useSession>["session"]): ProfileData {
  const fullName =
    session?.user?.fullName && session.user.fullName.length > 0
      ? session.user.fullName
      : null;
  const imageUrl = session?.user?.avatarUrl ?? null;

  return {
    user: {
      fullName,
      email: session?.user?.email ?? null,
      imageUrl,
      createdAt: null,
    },
    gamification: {
      levelInfo: {
        level: 1,
        totalXp: 0,
        currentXp: 0,
        xpForNext: 100,
        progress: 0,
      },
      metrics: {
        currentStreak: 0,
        longestStreak: 0,
        consistencyScore: 0,
      },
      achievements: [],
      badges: [],
    },
    habits: null,
    routines: null,
    tasks: null,
    goals: { total: 0, active: 0, completed: 0 },
  };
}

export function useProfileData(): {
  data: ProfileData;
  isLoading: boolean;
} {
  const { session } = useSession();
  const data = useMemo(() => buildStubProfile(session), [session]);
  return { data, isLoading: false };
}
