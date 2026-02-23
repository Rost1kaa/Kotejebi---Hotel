import type { PoolClient } from "pg";

import { getDbPool } from "@/lib/db";

const WINDOW_MS = 10 * 60 * 1000;
const BLOCK_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

type RateLimitAction = "login" | "register";

type EnforceRateLimitInput = {
  action: RateLimitAction;
  email: string;
  ip: string;
};

export type RateLimitResult = {
  blocked: boolean;
  retryAfterSeconds: number;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function buildKeys({ action, email, ip }: EnforceRateLimitInput) {
  const safeIp = ip || "unknown";
  const safeEmail = normalizeEmail(email);

  return [`${action}:ip:${safeIp}`, `${action}:email:${safeEmail}`];
}

async function evaluateKey(
  client: PoolClient,
  key: string,
  now: Date
): Promise<RateLimitResult> {
  await client.query("BEGIN");

  try {
    await client.query(
      `
        INSERT INTO auth_rate_limits (key, count, first_attempt_at, updated_at)
        VALUES ($1, 0, $2, $2)
        ON CONFLICT (key) DO NOTHING
      `,
      [key, now]
    );

    const existing = await client.query<{
      count: number;
      first_attempt_at: Date;
      blocked_until: Date | null;
    }>(
      `
        SELECT count, first_attempt_at, blocked_until
        FROM auth_rate_limits
        WHERE key = $1
        FOR UPDATE
      `,
      [key]
    );

    const row = existing.rows[0];

    if (!row) {
      await client.query("ROLLBACK");
      return { blocked: false, retryAfterSeconds: 0 };
    }

    if (row.blocked_until && row.blocked_until > now) {
      const retryAfterSeconds = Math.ceil(
        (row.blocked_until.getTime() - now.getTime()) / 1000
      );

      await client.query(
        `
          UPDATE auth_rate_limits
          SET updated_at = $2
          WHERE key = $1
        `,
        [key, now]
      );

      await client.query("COMMIT");
      return {
        blocked: true,
        retryAfterSeconds: Math.max(retryAfterSeconds, 1)
      };
    }

    const windowExpired = now.getTime() - row.first_attempt_at.getTime() > WINDOW_MS;

    const nextCount = windowExpired ? 1 : row.count + 1;
    const nextFirstAttemptAt = windowExpired ? now : row.first_attempt_at;
    const nextBlockedUntil =
      nextCount > MAX_ATTEMPTS ? new Date(now.getTime() + BLOCK_MS) : null;

    await client.query(
      `
        UPDATE auth_rate_limits
        SET
          count = $2,
          first_attempt_at = $3,
          blocked_until = $4,
          updated_at = $5
        WHERE key = $1
      `,
      [key, nextCount, nextFirstAttemptAt, nextBlockedUntil, now]
    );

    await client.query("COMMIT");

    if (nextBlockedUntil) {
      return {
        blocked: true,
        retryAfterSeconds: Math.ceil(BLOCK_MS / 1000)
      };
    }

    return {
      blocked: false,
      retryAfterSeconds: 0
    };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}

export async function enforceAuthRateLimit(
  input: EnforceRateLimitInput
): Promise<RateLimitResult> {
  const keys = buildKeys(input);
  const now = new Date();

  const client = await getDbPool().connect();

  try {
    let longestBlock = 0;

    for (const key of keys) {
      const result = await evaluateKey(client, key, now);
      if (result.blocked) {
        longestBlock = Math.max(longestBlock, result.retryAfterSeconds);
      }
    }

    if (longestBlock > 0) {
      return {
        blocked: true,
        retryAfterSeconds: longestBlock
      };
    }

    return {
      blocked: false,
      retryAfterSeconds: 0
    };
  } finally {
    client.release();
  }
}
