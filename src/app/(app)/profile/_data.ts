import { useMemo } from "react";

import { useSession } from "@/core/auth/use-session";

import type { ProfileData } from "./_types";

function buildStubProfile(session: ReturnType<typeof useSession>["session"]): ProfileData {
  const meta = (session?.user?.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    typeof meta.full_name === "string" && meta.full_name.length > 0
      ? meta.full_name
      : typeof meta.name === "string" && meta.name.length > 0
        ? meta.name
        : null;
  const imageUrl =
    typeof meta.avatar_url === "string" ? meta.avatar_url : null;
  const createdAt = session?.user?.created_at
    ? new Date(session.user.created_at)
    : null;

  return {
    user: {
      fullName,
      email: session?.user?.email ?? null,
      imageUrl,
      createdAt,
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
