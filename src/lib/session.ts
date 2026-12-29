import { Session } from "../api-client/index.ts";
import { useSyncExternalStore } from "react";

export const session = new Session({
  baseUrl: window.location.origin,
  client: "portal",
  exclusively: (task) =>
    // Browsers offer locks only on HTTPS and localhost.
    navigator.locks ? (navigator.locks.request("session-renewal", task) as ReturnType<typeof task>) : task(),
});
export const api = session.api;

export const useSession = () => useSyncExternalStore(session.subscribe, session.getState);

export function useMe() {
  const state = useSession();
  if (state.status !== "signed-in") throw new Error("useMe needs a signed-in screen");
  return state.me;
}

export const useCan = () => {
  const { permissions } = useMe();
  return (permission: string) => permissions.includes(permission);
};
