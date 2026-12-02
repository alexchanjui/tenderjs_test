// src/utils/auth.helper.ts
import { jwtVerify } from "jose";
import { isSessionActive } from "../caches/session.cache";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { CurrentUser } from "../types/service.context";

/**
 * 驗證 JWT Token 與登入 Session
 */
export const verifyAuthToken = async (token: string): Promise<CurrentUser> => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("未設定 JWT_SECRET");
  }

  // JWT 驗證失敗才轉成未登入，Redis 連線錯誤交給系統錯誤處理
  const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
    algorithms: ["HS256"],
  }).catch(() => {
    throw new AppError(ErrorCode.UNAUTH, "Token 已過期或驗證失敗");
  });

  if (
    typeof payload.id !== "string" ||
    typeof payload.nodeId !== "string" ||
    (payload.nodeType !== "OPERATOR" && payload.nodeType !== "VENDOR") ||
    (payload.roleId != null && typeof payload.roleId !== "string") ||
    typeof payload.jti !== "string" ||
    typeof payload.exp !== "number"
  ) {
    throw new AppError(ErrorCode.UNAUTH, "Token 格式錯誤，請重新登入");
  }

  const currentUser: CurrentUser = {
    id: payload.id,
    roleId: payload.roleId ?? null,
    nodeId: payload.nodeId,
    nodeType: payload.nodeType,
  };

  const active = await isSessionActive(currentUser, payload.jti);

  if (!active) {
    throw new AppError(ErrorCode.UNAUTH, "登入已失效，請重新登入");
  }

  return currentUser;
};
