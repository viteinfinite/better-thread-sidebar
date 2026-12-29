import * as React from "react";
import { usePaseo, type AgentRef } from "@getpaseo/plugin/client";

// Derived from the SDK: an installed plugin cannot resolve @getpaseo/client, not even for types.
type ProviderSubagentsHandle = ReturnType<ReturnType<typeof usePaseo>["agents"]["ref"]>["providerSubagents"];

/** A subagent the provider runs inside a chat's session, such as a Claude Code Task. It is not a Paseo agent. */
export type ProviderSubagent = Awaited<ReturnType<ProviderSubagentsHandle["list"]>>["subagents"][number];

const none: readonly ProviderSubagent[] = Object.freeze([]);

/**
 * One subscription per chat, shared by every component that reads it and released with the last one. Each
 * subscription also carries the subagents' transcripts, so the sidebar must never open two for one chat.
 */
type Entry = {
  handle: ProviderSubagentsHandle;
  byId: Map<string, ProviderSubagent>;
  list: readonly ProviderSubagent[];
  listeners: Set<() => void>;
  /** Events that arrive while a list request is out, applied over its answer. */
  buffered: Array<(byId: Map<string, ProviderSubagent>) => void> | null;
  stop: () => void;
  /** Requests a fresh list; a second call while one is out runs once more after it. */
  refresh: () => void;
};

const entries = new Map<string, Entry>();

/** Running first, then newest; nested subagents follow their parent. */
function ordered(byId: ReadonlyMap<string, ProviderSubagent>): readonly ProviderSubagent[] {
  if (byId.size === 0) return none;
  const all = [...byId.values()];
  const children = new Map<string | null, ProviderSubagent[]>();
  for (const item of all) {
    const parent = item.parentSubagentId && byId.has(item.parentSubagentId) ? item.parentSubagentId : null;
    const siblings = children.get(parent);
    if (siblings) siblings.push(item); else children.set(parent, [item]);
  }
  const rank = (left: ProviderSubagent, right: ProviderSubagent) =>
    Number(right.status === "running") - Number(left.status === "running") || right.createdAt.localeCompare(left.createdAt);
  const result: ProviderSubagent[] = [];
  const visit = (parent: string | null) => {
    for (const item of (children.get(parent) ?? []).sort(rank)) {
      result.push(item);
      visit(item.id);
    }
  };
  visit(null);
  return result;
}

function publish(entry: Entry) {
  entry.list = ordered(entry.byId);
  for (const listener of entry.listeners) listener();
}

function open(key: string, handle: ProviderSubagentsHandle): Entry {
  let listing = false;
  let again = false;
  const entry: Entry = {
    handle, byId: new Map(), list: none, listeners: new Set(), buffered: null, stop: () => {},
    refresh: () => {
      if (listing) { again = true; return; }
      listing = true;
      entry.buffered = [];
      // Archived subagents are left out; a host that cannot list them keeps the last rows.
      handle.list().then(({ subagents }) => {
        if (entries.get(key) !== entry) return;
        const byId = new Map(subagents.filter(item => !item.archivedAt).map(item => [item.id, item]));
        for (const apply of entry.buffered ?? []) apply(byId);
        entry.byId = byId;
        publish(entry);
      }, () => {}).finally(() => {
        listing = false;
        entry.buffered = null;
        if (again && entries.get(key) === entry) { again = false; entry.refresh(); }
      });
    },
  };
  const apply = (change: (byId: Map<string, ProviderSubagent>) => void) => {
    entry.buffered?.push(change);
    change(entry.byId);
    publish(entry);
  };
  const subscription = handle.subscribe(event => {
    if (event.type === "upsert") {
      const item = event.subagent;
      apply(byId => { if (item.archivedAt) byId.delete(item.id); else byId.set(item.id, item); });
    } else if (event.type === "remove") {
      apply(byId => { byId.delete(event.subagentId); });
    } else if (event.type === "subscription_restored") {
      // Some events were missed while disconnected.
      entry.refresh();
    }
    // Timeline items are transcripts, which the sidebar does not show. An error means the host cannot
    // follow provider subagents; the chat then simply shows none.
  });
  entry.stop = subscription;
  // Listing after `ready` means no change falls between the list and the first event.
  subscription.ready.then(() => { if (entries.get(key) === entry) entry.refresh(); }, () => {});
  return entry;
}

/**
 * The provider subagents of a chat, live. Pass `enabled: false` to read nothing and hold no subscription.
 * `status` is the parent chat's own status: each change re-lists, because a subagent whose end was never
 * reported would otherwise stay "running" forever.
 */
export function useProviderSubagents(reference: AgentRef, enabled: boolean, status?: string): readonly ProviderSubagent[] {
  const paseo = usePaseo();
  const key = enabled ? reference.key : null;
  const subscribe = React.useCallback((listener: () => void) => {
    if (key == null) return () => {};
    let entry = entries.get(key);
    if (!entry) {
      // Hosts older than the provider subagent API have no handle; their chats show none.
      try {
        const handle = paseo.agents.ref(reference).providerSubagents as ProviderSubagentsHandle | undefined;
        if (!handle) return () => {};
        entry = open(key, handle);
      } catch { return () => {}; }
      entries.set(key, entry);
    }
    const current = entry;
    current.listeners.add(listener);
    return () => {
      current.listeners.delete(listener);
      if (current.listeners.size === 0 && entries.get(key) === current) {
        entries.delete(key);
        current.stop();
      }
    };
    // The reference is read only when the key changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, paseo]);
  const list = React.useSyncExternalStore(subscribe, () => (key == null ? none : entries.get(key)?.list ?? none));
  const seenStatus = React.useRef(status);
  React.useEffect(() => {
    if (seenStatus.current === status) return;
    seenStatus.current = status;
    if (key != null) entries.get(key)?.refresh();
  }, [key, status]);
  return list;
}

/** How deep a subagent sits under other subagents of the same chat; 0 for one the chat started itself. */
export function subagentDepth(item: ProviderSubagent, list: readonly ProviderSubagent[]): number {
  let depth = 0;
  let parent = item.parentSubagentId;
  while (parent && depth < 4) {
    const next = list.find(entry => entry.id === parent);
    if (!next) break;
    depth += 1;
    parent = next.parentSubagentId;
  }
  return depth;
}
