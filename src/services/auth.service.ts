// src/services/auth.service.ts
import bcrypt from "bcrypt";
import { plainToInstance } from "class-transformer";
import { decodeJwt, SignJWT } from "jose";
import { randomUUID } from "node:crypto";
import svgCaptcha from "svg-captcha";
import { LoginResponseDto, type AutoLoginRequestDto, type LoginRequestDto } from "../dtos/auth.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { UserWithRole } from "../repositories/interface/user.repository.interface";
import type { IServiceContext } from "../types/service.context";
import { createSession } from "../caches/session.cache";

export class AuthService {
  private readonly jwtSecret: Uint8Array;
  private readonly CAPTCHA_PREFIX = "captcha:";

  constructor(private readonly ctx: IServiceContext) {
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("未設定 JWT_SECRET 環境變數");
    }

    this.jwtSecret = new TextEncoder().encode(secret);
  }

  /**
   * 產生登入驗證碼
   */
  public async generateCaptcha() {
    const captcha = svgCaptcha.create({
      size: 4,
      ignoreChars: "0o1i",
      noise: 1,
      color: false,
      background: "#ffffff",
    });

    const captchaId = randomUUID();
    const redisKey = `${this.CAPTCHA_PREFIX}${captchaId}`;

    // 驗證碼不區分大小寫，五分鐘後過期
    await this.ctx.redis.set(redisKey, captcha.text.toLowerCase(), "EX", 300);

    return {
      captchaId,
      svg: captcha.data,
      ...(process.env.NODE_ENV === "development" && {
        text: captcha.text,
      }),
    };
  }

  /**
   * 使用者登入
   */
  public async login(data: LoginRequestDto): Promise<LoginResponseDto> {
    const { account, password, captchaId, captcha } = data;
    const redisKey = `${this.CAPTCHA_PREFIX}${captchaId}`;

    const storedCaptcha = await this.ctx.redis.get(redisKey);

    if (!storedCaptcha) {
      throw new AppError(ErrorCode.CAPTCHA_EXPIRED);
    }

    if (storedCaptcha !== captcha.toLowerCase()) {
      throw new AppError(ErrorCode.CAPTCHA_ERROR);
    }

    // 驗證成功後刪除，避免重複使用
    await this.ctx.redis.del(redisKey);

    const user = await this.ctx.repos.user.findByAccount(account);

    if (!user) {
      throw new AppError(ErrorCode.ACCOUNT_NOT_EXIST);
    }

    if (!user.isActive || !user.node.isActive) {
      throw new AppError(ErrorCode.ACCOUNT_DISABLED);
    }

    // 有指派角色時，確認角色仍啟用
    if (user.role && !user.role.isActive) {
      throw new AppError(ErrorCode.ACCOUNT_DISABLED, "角色已停用");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new AppError(ErrorCode.PASSWORD_ERROR);
    }

    return this.generateTokenResponse(user);
  }

  /**
   * 自動登入（開發環境專用）
   */
  public async autoLogin(data: AutoLoginRequestDto): Promise<LoginResponseDto> {
    if (process.env.NODE_ENV !== "development") {
      throw new AppError(ErrorCode.FAIL, "此功能僅限開發環境使用");
    }

    const user = await this.ctx.repos.user.findByAccount(data.account);

    if (!user) {
      throw new AppError(ErrorCode.ACCOUNT_NOT_EXIST);
    }

    if (!user.isActive || !user.node.isActive) {
      throw new AppError(ErrorCode.ACCOUNT_DISABLED);
    }

    // 有指派角色時，確認角色仍啟用
    if (user.role && !user.role.isActive) {
      throw new AppError(ErrorCode.ACCOUNT_DISABLED, "角色已停用");
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new AppError(ErrorCode.PASSWORD_ERROR);
    }

    return this.generateTokenResponse(user);
  }

  /**
   * 產生 JWT Token，並建立對應的登入 Session
   */
  private async generateTokenResponse(user: UserWithRole): Promise<LoginResponseDto> {
    const sessionId = randomUUID();

    const userPayload = {
      id: user.id,
      account: user.account,
      email: user.email,
      roleId: user.roleId,
      nodeId: user.nodeId,
      nodeType: user.node.type,
    };

    const token = await new SignJWT(userPayload)
      .setProtectedHeader({ alg: "HS256" })
      .setJti(sessionId)
      .setIssuedAt()
      .setExpirationTime(process.env.JWT_EXPIRES_IN || "1d")
      .sign(this.jwtSecret);

    // 讀取剛簽發 Token 的到期時間，確保 Redis 與 JWT 同時到期
    const { exp } = decodeJwt(token);

    if (exp === undefined) {
      throw new Error("登入 Token 未設定到期時間");
    }

    await createSession(
      {
        id: user.id,
        roleId: user.roleId,
        nodeId: user.nodeId,
        nodeType: user.node.type as "OPERATOR" | "VENDOR",
      },
      sessionId,
      exp,
    );

    return plainToInstance(LoginResponseDto, { token, user }, { excludeExtraneousValues: true });
  }
}
