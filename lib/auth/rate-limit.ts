import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type LimitConfig = {
  maxAttempts: number;
  windowSeconds: number;
};

export const ADMIN_RATE_LIMITS = {
  LOGIN: { maxAttempts: 5, windowSeconds: 15 * 60 },
  FORGOT_PASSWORD: { maxAttempts: 5, windowSeconds: 15 * 60 },
} as const;

const hasUpstash =
  Boolean(process.env.UPSTASH_REDIS_REST_URL) &&
  Boolean(process.env.UPSTASH_REDIS_REST_TOKEN);

const memoryStore = new Map<string, { count: number; resetAt: number }>();
const limiters = new Map<string, Ratelimit>();

let redisClient: Redis | undefined;

function getRedisClient() {
  redisClient ??= new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });

  return redisClient;
}

function getRateLimiter(config: LimitConfig) {
  const key = `${config.maxAttempts}:${config.windowSeconds}`;

  if (!limiters.has(key)) {
    limiters.set(
      key,
      new Ratelimit({
        redis: getRedisClient(),
        limiter: Ratelimit.slidingWindow(config.maxAttempts, `${config.windowSeconds} s`),
        analytics: false,
        prefix: "backoffice-admin",
      }),
    );
  }

  return limiters.get(key)!;
}

function checkMemoryLimit(key: string, config: LimitConfig) {
  const now = Date.now();
  const current = memoryStore.get(key);

  if (!current || now > current.resetAt) {
    memoryStore.set(key, {
      count: 1,
      resetAt: now + config.windowSeconds * 1000,
    });
    return { allowed: true as const };
  }

  current.count += 1;

  if (current.count > config.maxAttempts) {
    return {
      allowed: false as const,
      retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
    };
  }

  return { allowed: true as const };
}

export async function enforceRateLimit(key: string, config: LimitConfig) {
  if (!hasUpstash) {
    return checkMemoryLimit(key, config);
  }

  const result = await getRateLimiter(config).limit(key);

  if (!result.success) {
    return {
      allowed: false as const,
      retryAfterSeconds: Math.max(Math.ceil((result.reset - Date.now()) / 1000), 1),
    };
  }

  return { allowed: true as const };
}

export function getRequestIp(headers: Headers) {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() ?? "unknown";
  }

  return headers.get("x-real-ip") ?? "unknown";
}
