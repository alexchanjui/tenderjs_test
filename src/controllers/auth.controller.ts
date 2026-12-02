// src/controllers/auth.controller.ts
import { plainToInstance } from "class-transformer";
import { Router, type Request, type Response } from "express";
import { AutoLoginRequestDto, LoginRequestDto } from "../dtos/auth.dto";
import { validationMiddleware } from "../middlewares/validation.middleware";
import type { AuthService } from "../services/auth.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class AuthController implements IController {
  public path = "/auth";
  public router = Router();

  constructor(private readonly authService: AuthService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    this.router.get("/captcha", this.getCaptcha);
    this.router.post("/login", validationMiddleware(LoginRequestDto), this.login);

    // 非開發環境不提供自動登入路由
    if (process.env.NODE_ENV === "development") {
      this.router.post("/auto-login", validationMiddleware(AutoLoginRequestDto), this.autoLogin);
    }
  }

  /**
   * 取得登入驗證碼
   */
  private getCaptcha = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.authService.generateCaptcha();

    R.success(res, result);
  };

  /**
   * 使用者登入
   */
  private login = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(LoginRequestDto, req.body);

    const result = await this.authService.login(dto);

    R.success(res, result);
  };

  /**
   * 自動登入（開發環境專用）
   */
  private autoLogin = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(AutoLoginRequestDto, req.body);

    const result = await this.authService.autoLogin(dto);

    R.success(res, result);
  };
}
