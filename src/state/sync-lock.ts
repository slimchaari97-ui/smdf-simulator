import { NacefError } from "../errors/nacef-error.js";
import type { SmdfStore } from "./store.js";

export function acquireSyncLock(
  store: SmdfStore,
  agentMac: string,
  ttlSeconds: number,
): void {
  const now = Date.now();
  const currentLock = store.syncLock;

  if (
    currentLock !== null &&
    currentLock.expiresAt > now &&
    currentLock.agentMac !== agentMac
  ) {
    throw new NacefError(517);
  }

  store.syncLock = {
    agentMac,
    expiresAt: now + ttlSeconds * 1000,
  };
}

export function releaseSyncLock(store: SmdfStore, agentMac: string): void {
  if (store.syncLock?.agentMac === agentMac) {
    store.syncLock = null;
  }
}
