// src/controllers/user.controller.ts
import { plainToInstance } from "class-transformer";
import { Router, type Request, type Response } from "express";
import { PaginationRequestDto } from "../dtos/pagination.dto";
import {
  CreateUserRequestDto,
  UpdateUserRequestDto,
  UpdatePersonalProfileRequestDto,
  UpdatePersonalPasswordRequestDto,
} from "../dtos/user.dto";
import { validationMiddleware } from "../middlewares/validation.middleware";
import type { UserService } from "../services/user.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class UserController implements IController {
  public path = "/users";
  public router = Router();

  constructor(private readonly userService: UserService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    this.router.get("/me", this.getMyProfile);
    this.router.put(
      "/me",
      validationMiddleware(UpdatePersonalProfileRequestDto, "body"),
      this.updatePersonalProfile,
    );
    this.router.put(
      "/me/password",
      validationMiddleware(UpdatePersonalPasswordRequestDto, "body"),
      this.updatePersonalPassword,
    );
    this.router.get("/", validationMiddleware(PaginationRequestDto, "query"), this.getUsers);
    this.router.post("/", validationMiddleware(CreateUserRequestDto, "body"), this.createUser);
    this.router.put("/:id", validationMiddleware(UpdateUserRequestDto, "body"), this.updateUser);
    this.router.delete("/:id", this.deleteUser);
  }

  /**
   * 取得使用者列表
   */
  private getUsers = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(PaginationRequestDto, req.query);

    const result = await this.userService.getUsers(dto);

    R.success(res, result);
  };

  /**
   * 建立使用者
   */
  private createUser = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(CreateUserRequestDto, req.body);

    await this.userService.createUser(dto);

    R.success(res);
  };

  /**
   * 更新使用者
   */
  private updateUser = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdateUserRequestDto, req.body);

    await this.userService.updateUser(req.params.id, dto);

    R.success(res);
  };

  /**
   * 刪除使用者
   */
  private deleteUser = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.userService.deleteUser(req.params.id);

    R.success(res);
  };

  /**
   * 取得個人資料
   */
  private getMyProfile = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.userService.getMyProfile();

    R.success(res, result);
  };

  /**
   * 更新個人資料
   */
  private updatePersonalProfile = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdatePersonalProfileRequestDto, req.body);

    await this.userService.updatePersonalProfile(dto);

    R.success(res);
  };

  /**
   * 更新個人密碼
   */
  private updatePersonalPassword = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdatePersonalPasswordRequestDto, req.body);

    await this.userService.updatePersonalPassword(dto);

    R.success(res);
  };
}
