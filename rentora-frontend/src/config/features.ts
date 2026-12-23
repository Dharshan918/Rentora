/**
 * Feature flags for optional platform capabilities.
 * AI features remain fully intact in the codebase and can be re-enabled
 * anytime by setting VITE_ENABLE_AI=true in the frontend environment.
 */
const viteEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;

export const FEATURES = {
  AI_ENABLED: viteEnv?.VITE_ENABLE_AI === 'true',
} as const;
