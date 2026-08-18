import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";

import { exploreApi } from "./api";
import { EMPTY_ARCHIVE, buildArchive, type Archive } from "./build";
import { matchesSlug } from "./expedition";

export const exploreKeys = {
  all: ["travel-explore"] as const,
  rows: () => [...exploreKeys.all, "rows"] as const,
};

/**
 * The whole archive, assembled once.
 *
 * One query rather than five, for the same reason the library uses one: every
 * screen in Explore needs the same five lists, and an expedition cannot know
 * which places belong to it without the places. Five separately-cached sources
 * would mean five loading states for one archive and five chances to render a
 * trip with its legs missing.
 */
export function useArchive(): { archive: Archive } & Omit<
  ReturnType<typeof useQuery<Awaited<ReturnType<typeof exploreApi.rows>>>>,
  "data"
> {
  const { data, ...rest } = useQuery({
    queryKey: exploreKeys.rows(),
    queryFn: ({ signal }) => exploreApi.rows(signal),
    staleTime: 10 * 60_000,
  });

  const archive = useMemo(() => (data ? buildArchive(data) : EMPTY_ARCHIVE), [data]);

  return { archive, ...rest };
}

export function useExpedition(slug: string | undefined) {
  const { archive, ...rest } = useArchive();
  const expedition = useMemo(
    () => (slug ? archive.expeditions.find((e) => matchesSlug(e, slug)) : undefined),
    [archive, slug],
  );
  return { expedition, archive, ...rest };
}

export function usePlace(slug: string | undefined) {
  const { archive, ...rest } = useArchive();
  const place = useMemo(
    () => (slug ? archive.places.find((p) => matchesSlug(p, slug)) : undefined),
    [archive, slug],
  );
  return { place, archive, ...rest };
}

export function useStory(slug: string | undefined) {
  const { archive, ...rest } = useArchive();
  const story = useMemo(
    () => (slug ? archive.stories.find((s) => matchesSlug(s, slug)) : undefined),
    [archive, slug],
  );
  return { story, archive, ...rest };
}
