import { ConvexError, v } from "convex/values";
import { action } from "./_generated/server";
import { readAppleRevocationConfig, revokeAppleAuthorizationCode } from "./lib/appleRevocation";

/**
 * Revokes the caller's Sign in with Apple tokens during account deletion (Apple requires it). The
 * authorization code is single-use, expires in five minutes and can only be obtained by the Apple Account
 * signed in on the phone, so it cannot revoke another person's authorization.
 *
 * Never throws for Apple-side problems: deletion must stay possible if the key is missing or Apple is down.
 */
export const revokeSignInWithApple = action({
  args: { authorizationCode: v.string() },
  returns: v.object({
    status: v.union(v.literal("revoked"), v.literal("not_configured"), v.literal("failed")),
    reason: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    if (!(await ctx.auth.getUserIdentity())) throw new ConvexError("Sign in first.");
    if (args.authorizationCode.length > 4096) return { status: "failed" as const, reason: "invalid_authorization_code" };
    try {
      const result = await revokeAppleAuthorizationCode({
        config: readAppleRevocationConfig(process.env),
        authorizationCode: args.authorizationCode,
        fetchImpl: fetch,
      });
      if (result.status !== "revoked") console.warn("Sign in with Apple revocation incomplete", result);
      return result;
    } catch (error) {
      console.error("Sign in with Apple revocation failed", error);
      return { status: "failed" as const, reason: "network" };
    }
  },
});
