// src/caches/session.cache.ts
import type { CurrentUser } from "../types/service.context";
import redisInstance from "../utils/redis";

const CACHE_PREFIX = "auth:session:v1:";

/**
 * Session Key 包含組織、角色、使用者與登入識別碼，
 * 方便依使用者、角色或組織撤銷登入。
 */
const getSessionKey = (user: CurrentUser, sessionId: string): string => {
  const nodeId = user.nodeId.toLowerCase();
  const roleId = user.roleId?.toLowerCase() ?? "none";
  const userId = user.id.toLowerCase();

  return `${CACHE_PREFIX}${nodeId}:${roleId}:${userId}:${sessionId}`;
};

/**
 * 建立登入 Session，到期時間與 JWT 相同
 */
export const createSession = async (
  user: CurrentUser,
  sessionId: string,
  expiresAt: number,
): Promise<void> => {
  await redisInstance.client.set(getSessionKey(user, sessionId), "1", "EXAT", expiresAt);
};

/**
 * 確認登入 Session 是否仍有效，不查詢資料庫
 */
export const isSessionActive = async (user: CurrentUser, sessionId: string): Promise<boolean> => {
  const session = await redisInstance.client.get(getSessionKey(user, sessionId));

  return session === "1";
};

/**
 * 分批清除符合條件的 Session
 */
const invalidateSessions = async (pattern: string): Promise<void> => {
  let cursor = "0";

  do {
    const [nextCursor, keys] = await redisInstance.client.scan(
      cursor,
      "MATCH",
      pattern,
      "COUNT",
      200,
    );

    cursor = nextCursor;

    if (keys.length > 0) {
      await redisInstance.client.del(...keys);
    }
  } while (cursor !== "0");
};

/**
 * 撤銷指定使用者的所有登入
 */
export const invalidateUserSessions = async (userId: string): Promise<void> => {
  await invalidateSessions(`${CACHE_PREFIX}*:*:${userId.toLowerCase()}:*`);
};

/**
 * 撤銷使用指定角色的所有登入
 */
export const invalidateRoleSessions = async (roleId: string): Promise<void> => {
  await invalidateSessions(`${CACHE_PREFIX}*:${roleId.toLowerCase()}:*:*`);
};

/**
 * 撤銷指定組織的所有登入
 */
export const invalidateNodeSessions = async (nodeId: string): Promise<void> => {
  await invalidateSessions(`${CACHE_PREFIX}${nodeId.toLowerCase()}:*:*:*`);
};
