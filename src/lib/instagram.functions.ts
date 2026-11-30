import { createServerFn } from "@tanstack/react-start";

export const syncInstagramInbox = createServerFn({ method: "POST" }).handler(async () => {
  const { syncInstagramInboxServer } = await import("./instagram.server");
  return syncInstagramInboxServer();
});
