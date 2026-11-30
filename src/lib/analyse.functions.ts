import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const unknown = z.literal("unknown");

const input = z.object({
  sender: z.object({
    username: z.string().max(100),
    name: z.string().max(100),
    has_profile_pic: z.union([z.boolean(), unknown]),
    follower_count: z.union([z.number().int().min(0), unknown]),
    follows_you: z.union([z.boolean(), unknown]),
    you_follow_them: z.union([z.boolean(), unknown]),
    is_verified: z.boolean(),
  }),
  message: z.string().min(1).max(2000),
});

export const analyseDm = createServerFn({ method: "POST" })
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data }) => {
    const { getRequestIP } = await import("@tanstack/react-start/server");
    const { analyseDmServer } = await import("./analyse.server");
    const visitor = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    return analyseDmServer(visitor, data.sender, data.message);
  });
