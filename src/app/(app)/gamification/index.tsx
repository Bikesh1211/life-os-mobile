import {
  Award,
  Flame,
  History,
  RefreshCw,
  Repeat,
  Star,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

import { useScrollPublish } from "@/components/chrome/use-scroll-publish";
import { useChromeInsets } from "@/constants/chrome";
import { StatTile } from "@/core/ui/StatTile";
import { TabStrip, type TabDef } from "@/core/ui/TabStrip";
import { useTheme } from "@/core/ui/theme";

import { ChallengeCard } from "@/modules/gamification/components/ChallengeCard";
import { LevelCard } from "@/modules/gamification/components/LevelCard";
import { RewardCard } from "@/modules/gamification/components/RewardCard";
import { XpHistoryList } from "@/modules/gamification/components/XpHistoryList";
import {
  BADGE_CATEGORY_COLORS,
  BADGE_CATEGORY_ORDER,
  XP_COLOR,
} from "@/modules/gamification/constants";
import {
  useGamificationProfile,
  useGamificationSync,
  useXpHistory,
} from "@/modules/gamification/queries";
import type {
  Achievement,
  Badge,
  GamificationTab,
} from "@/modules/gamification/types";

const TABS: TabDef<GamificationTab>[] = [
  { id: "overview", label: "Overview", icon: Trophy },
  { id: "achievements", label: "Achievements", icon: Award },
  { id: "badges", label: "Badges", icon: Target },
  { id: "challenges", label: "Challenges", icon: Repeat },
  { id: "history", label: "History", icon: History },
];

export default function GamificationScreen() {
  const t = useTheme();
  const { contentTop, contentBottom } = useChromeInsets();
  const scroll = useScrollPublish();

  const [tab, setTab] = useState<GamificationTab>("overview");

  const profileQuery = useGamificationProfile();
  const historyQuery = useXpHistory(20);
  const sync = useGamificationSync();

  const profile = profileQuery.data ?? null;

  // `/profile` returns the catalogue and the unlock rows separately, so unlock
  // state is resolved by id rather than read off each item.
  const unlockedAchievementIds = useMemo(
    () =>
      new Set(
        (profile?.achievements.unlocked ?? [])
          .map((u) => u.achievementId)
          .filter((id): id is string => !!id),
      ),
    [profile],
  );

  const unlockedBadgeIds = useMemo(
    () =>
      new Set(
        (profile?.badges.unlocked ?? [])
          .map((u) => u.badgeId)
          .filter((id): id is string => !!id),
      ),
    [profile],
  );

  const recentAchievements = useMemo(() => {
    if (!profile) return [];
    return profile.achievements.all
      .filter((a) => unlockedAchievementIds.has(a.id))
      .slice(-4)
      .reverse();
  }, [profile, unlockedAchievementIds]);

  const handleSync = useCallback(async () => {
    try {
      const result = await sync.mutateAsync();
      const unlocked =
        result.unlockedAchievements.length + result.unlockedBadges.length;
      Alert.alert(
        "Progress synced",
        unlocked > 0
          ? `${unlocked} new ${unlocked === 1 ? "reward" : "rewards"} unlocked.`
          : "Everything is up to date.",
      );
    } catch {
      Alert.alert("Sync failed", "Check your connection and try again.");
    }
  }, [sync]);

  const refreshing =
    profileQuery.isFetching || (tab === "history" && historyQuery.isFetching);

  const onRefresh = useCallback(() => {
    profileQuery.refetch();
    if (tab === "history") historyQuery.refetch();
  }, [profileQuery, historyQuery, tab]);

  if (profileQuery.isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: t.bg,
          paddingTop: contentTop,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="small" color={t.accent} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, paddingTop: contentTop }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingTop: 4,
          paddingBottom: 6,
        }}
      >
        <View>
          <Text style={{ fontSize: 22, fontWeight: "700", color: t.fg }}>
            Gamification
          </Text>
          <Text style={{ fontSize: 12, color: t.muted, marginTop: 2 }}>
            XP, levels, achievements and badges
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sync progress"
          onPress={handleSync}
          disabled={sync.isPending}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 5,
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: t.accentSoft,
            opacity: sync.isPending ? 0.6 : 1,
          }}
        >
          {sync.isPending ? (
            <ActivityIndicator size="small" color={t.accent} />
          ) : (
            <RefreshCw size={15} color={t.accent} />
          )}
          <Text style={{ fontSize: 13, fontWeight: "700", color: t.accent }}>
            Sync
          </Text>
        </Pressable>
      </View>

      <TabStrip tabs={TABS} value={tab} onChange={setTab} />

      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingTop: 6,
          paddingBottom: contentBottom + 24,
          gap: 12,
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={t.accent}
          />
        }
        {...scroll}
      >
        {!profile ? (
          <Text
            style={{
              fontSize: 13,
              color: t.muted,
              textAlign: "center",
              paddingVertical: 40,
            }}
          >
            Could not load your progress.
          </Text>
        ) : tab === "overview" ? (
          <>
            <LevelCard
              levelInfo={profile.levelInfo}
              currentStreak={profile.metrics?.currentStreak}
            />

            <View style={{ flexDirection: "row", gap: 8 }}>
              <StatTile
                icon={<Trophy size={15} color={XP_COLOR} />}
                label="Total XP"
                value={profile.levelInfo.totalXp.toLocaleString()}
                tint={XP_COLOR}
              />
              <StatTile
                icon={<TrendingUp size={15} color={t.accent} />}
                label="Level"
                value={profile.levelInfo.level}
                tint={t.accent}
              />
              <StatTile
                icon={<Flame size={15} color="#f97316" />}
                label="Streak"
                value={`${profile.metrics?.currentStreak ?? 0}d`}
                tint="#f97316"
              />
              <StatTile
                icon={<Star size={15} color="#14b8a6" />}
                label="Consistency"
                value={`${profile.metrics?.consistencyScore ?? 0}%`}
                tint="#14b8a6"
              />
            </View>

            <SectionHeader
              title="Recent Achievements"
              actionLabel="View all"
              onAction={() => setTab("achievements")}
            />
            {recentAchievements.length > 0 ? (
              <View style={{ gap: 8 }}>
                {recentAchievements.map((a: Achievement) => (
                  <RewardCard
                    key={a.id}
                    name={a.name}
                    description={a.description}
                    icon={a.icon}
                    xpReward={a.xpReward}
                    unlocked
                  />
                ))}
              </View>
            ) : (
              <EmptyNote text="No achievements yet. Sync your progress to check for unlockable achievements." />
            )}

            <SectionHeader
              title="Active Challenges"
              actionLabel="View all"
              onAction={() => setTab("challenges")}
            />
            {profile.challenges.length > 0 ? (
              <View style={{ gap: 8 }}>
                {profile.challenges.slice(0, 4).map((c) => (
                  <ChallengeCard key={c.id} challenge={c} />
                ))}
              </View>
            ) : (
              <EmptyNote text="No active challenges right now." />
            )}
          </>
        ) : tab === "achievements" ? (
          <>
            <SectionHeader
              title="All Achievements"
              badge={`${profile.achievements.unlocked.length}/${profile.achievements.all.length} unlocked`}
            />
            <View style={{ gap: 8 }}>
              {profile.achievements.all.map((a: Achievement) => (
                <RewardCard
                  key={a.id}
                  name={a.name}
                  description={a.description}
                  icon={a.icon}
                  xpReward={a.xpReward}
                  unlocked={unlockedAchievementIds.has(a.id)}
                />
              ))}
            </View>
          </>
        ) : tab === "badges" ? (
          <>
            <SectionHeader
              title="All Badges"
              badge={`${profile.badges.unlocked.length}/${profile.badges.all.length} unlocked`}
            />
            {BADGE_CATEGORY_ORDER.map((category) => {
              const badges = profile.badges.all.filter(
                (b: Badge) => b.category === category,
              );
              if (badges.length === 0) return null;
              return (
                <View key={category} style={{ gap: 8 }}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: t.muted,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginTop: 4,
                    }}
                  >
                    {category}
                  </Text>
                  {badges.map((b: Badge) => (
                    <RewardCard
                      key={b.id}
                      name={b.name}
                      description={b.description}
                      icon={b.icon}
                      xpReward={b.xpReward}
                      tint={BADGE_CATEGORY_COLORS[b.category]}
                      unlocked={unlockedBadgeIds.has(b.id)}
                    />
                  ))}
                </View>
              );
            })}
          </>
        ) : tab === "challenges" ? (
          profile.challenges.length > 0 ? (
            <View style={{ gap: 10 }}>
              {profile.challenges.map((c) => (
                <ChallengeCard key={c.id} challenge={c} />
              ))}
            </View>
          ) : (
            <EmptyNote text="No active challenges right now." />
          )
        ) : (
          <>
            <SectionHeader title="Recent XP History" />
            <XpHistoryList
              transactions={(historyQuery.data ?? []).slice(0, 15)}
              isLoading={historyQuery.isLoading}
            />
          </>
        )}
      </ScrollView>
    </View>
  );
}

function SectionHeader({
  title,
  badge,
  actionLabel,
  onAction,
}: {
  title: string;
  badge?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const t = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 6,
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: "700", color: t.fg }}>
        {title}
      </Text>
      {badge ? (
        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 999,
            backgroundColor: `${XP_COLOR}26`,
          }}
        >
          <Text style={{ fontSize: 10, fontWeight: "700", color: XP_COLOR }}>
            {badge}
          </Text>
        </View>
      ) : null}
      <View style={{ flex: 1 }} />
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          hitSlop={6}
        >
          <Text style={{ fontSize: 12, fontWeight: "600", color: t.accent }}>
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function EmptyNote({ text }: { text: string }) {
  const t = useTheme();
  return (
    <Text
      style={{
        fontSize: 13,
        color: t.muted,
        textAlign: "center",
        paddingVertical: 24,
        paddingHorizontal: 16,
        lineHeight: 19,
      }}
    >
      {text}
    </Text>
  );
}
