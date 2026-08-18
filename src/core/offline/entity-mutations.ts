import type { QueryClient, QueryKey } from "@tanstack/react-query";

import { getNetworkStatus } from "@/core/network/network.service";
import {
  cancelAndSnapshot,
  createTempId,
  insertIntoLists,
  invalidateQuietly,
  removeFromLists,
  replaceInLists,
  restoreSnapshot,
  updateInLists,
  type Identified,
} from "./optimistic";

/**
 * Registers mutations as *mutation defaults* rather than inline `useMutation`
 * options.
 *
 * Defaults are what make the offline queue durable. A mutation paused while
 * offline is persisted to disk by key alone — its function is not
 * serialisable. On the next launch React Query rehydrates the paused mutation
 * and looks its behaviour up by key, so the work only replays if the key was
 * registered here before hydration ran.
 *
 * Screens keep calling `useCreateTask()` etc.; those hooks now carry only a
 * `mutationKey`, and everything below applies automatically.
 */

type Snapshot = [QueryKey, unknown][];
type Context = { snapshot: Snapshot; tempId?: string };

export type EntityMutationKeys = {
  create: readonly [string, "create"];
  update: readonly [string, "update"];
  remove: readonly [string, "delete"];
};

export function entityMutationKeys(domain: string): EntityMutationKeys {
  return {
    create: [domain, "create"] as const,
    update: [domain, "update"] as const,
    remove: [domain, "delete"] as const,
  };
}

export type UpdateVariables<TUpdate> = { id: string; data: TUpdate };

/**
 * Two prefixes, because they answer different questions.
 *
 * `patchPrefix` must match *only* caches holding this entity type. A domain
 * root like `["notes"]` also covers `["notes","tags"]` and
 * `["goals"]` covers `["goals","milestones",id]` — both arrays of a
 * *different* shape. Patching at the root would splice a draft note into the
 * tag list. `["notes","list"]` cannot.
 *
 * `invalidatePrefix` is the opposite: deliberately broad, because a write does
 * invalidate the sibling caches (a new milestone changes its goal's progress).
 */
export type MutationScope = {
  /** Narrow: caches whose data is an array of this entity. */
  patchPrefix: QueryKey;
  /** Broad: everything this write should mark stale. Defaults to `patchPrefix`. */
  invalidatePrefix?: QueryKey;
};

export type EntityMutationConfig<
  TEntity extends Identified,
  TCreate,
  TUpdate,
> = MutationScope & {
  /** Namespace for the mutation keys, e.g. `"tasks"`. */
  domain: string;
  api: {
    create: (input: TCreate) => Promise<TEntity>;
    update: (id: string, input: TUpdate) => Promise<TEntity>;
    remove: (id: string) => Promise<void>;
  };
  /**
   * Builds the provisional record rendered before the server answers. It only
   * has to be good enough for the row component — the real record replaces it
   * as soon as the request lands.
   */
  draft: (input: TCreate, tempId: string) => TEntity;
  /**
   * Maps an update payload onto the cached record. Defaults to a shallow
   * merge, which is right whenever the input fields mirror the entity fields.
   */
  applyUpdate?: (input: TUpdate) => Partial<TEntity>;
};

/**
 * Registers a mutation whose input is a single value — an id for toggles,
 * pins, archives, or a small object for compound actions. Same durability as
 * the CRUD triad: registered by key, so it replays after a restart.
 */
export function registerIdMutation<TVars>(
  queryClient: QueryClient,
  options: {
    key: readonly unknown[];
    /** What this write marks stale, and what rollback restores. */
    invalidatePrefix: QueryKey;
    mutationFn: (vars: TVars) => Promise<unknown>;
    /**
     * Applies the expected outcome to the cache before the server confirms.
     * It targets its own keys, so no patch scope is needed here.
     */
    optimistic?: (vars: TVars) => void;
  },
): void {
  const { key, invalidatePrefix, mutationFn, optimistic } = options;

  queryClient.setMutationDefaults(key, {
    mutationFn,
    onMutate: async (vars: TVars): Promise<Context> => {
      // Snapshot the broad scope: rollback has to undo everything the
      // optimistic write and the cancelled refetches could have touched.
      const snapshot = await cancelAndSnapshot(queryClient, invalidatePrefix);
      optimistic?.(vars);
      return { snapshot };
    },
    onError: (_err: unknown, _vars: TVars, context?: Context) => {
      restoreSnapshot(queryClient, context?.snapshot);
    },
    onSettled: () =>
      invalidateQuietly(
        queryClient,
        invalidatePrefix,
        getNetworkStatus().isOnline,
      ),
  });
}

export function registerEntityMutations<
  TEntity extends Identified,
  TCreate,
  TUpdate,
>(
  queryClient: QueryClient,
  config: EntityMutationConfig<TEntity, TCreate, TUpdate>,
): EntityMutationKeys {
  const keys = entityMutationKeys(config.domain);
  const { patchPrefix, api, draft } = config;
  const invalidatePrefix = config.invalidatePrefix ?? patchPrefix;
  const applyUpdate =
    config.applyUpdate ??
    ((input: TUpdate) => input as unknown as Partial<TEntity>);

  queryClient.setMutationDefaults(keys.create, {
    mutationFn: (input: TCreate) => api.create(input),
    onMutate: async (input: TCreate): Promise<Context> => {
      const snapshot = await cancelAndSnapshot(queryClient, invalidatePrefix);
      const tempId = createTempId();
      insertIntoLists(queryClient, patchPrefix, draft(input, tempId));
      return { snapshot, tempId };
    },
    onError: (_err: unknown, _input: TCreate, context?: Context) => {
      restoreSnapshot(queryClient, context?.snapshot);
    },
    onSuccess: (created: TEntity, _input: TCreate, context?: Context) => {
      // Swap the provisional row in place so it keeps its position. After a
      // cold-start replay there is no context to swap against; the refetch
      // queued by onSettled clears the orphan instead.
      if (context?.tempId) {
        replaceInLists(queryClient, patchPrefix, context.tempId, created);
      }
    },
    onSettled: () =>
      invalidateQuietly(
        queryClient,
        invalidatePrefix,
        getNetworkStatus().isOnline,
      ),
  });

  registerIdMutation<UpdateVariables<TUpdate>>(queryClient, {
    key: keys.update,
    invalidatePrefix,
    mutationFn: ({ id, data }) => api.update(id, data),
    optimistic: ({ id, data }) =>
      updateInLists<TEntity>(queryClient, patchPrefix, id, applyUpdate(data)),
  });

  registerIdMutation<string>(queryClient, {
    key: keys.remove,
    invalidatePrefix,
    mutationFn: (id) => api.remove(id),
    optimistic: (id) => removeFromLists<TEntity>(queryClient, patchPrefix, id),
  });

  return keys;
}
