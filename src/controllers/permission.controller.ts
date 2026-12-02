// src/controllers/permission.controller.ts
import { plainToInstance } from "class-transformer";
import { Router, type Request, type Response } from "express";
import { CreatePermissionRequestDto, UpdatePermissionRequestDto } from "../dtos/permission.dto";
import { validationMiddleware } from "../middlewares/validation.middleware";
import type { PermissionService } from "../services/permission.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class PermissionController implements IController {
  public path = "/permissions";
  public router = Router();

  constructor(private readonly permissionService: PermissionService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    this.router.get("/", this.getPermissions);
    this.router.post("/", validationMiddleware(CreatePermissionRequestDto), this.createPermission);
    this.router.put(
      "/:id",
      validationMiddleware(UpdatePermissionRequestDto),
      this.updatePermission,
    );
    this.router.delete("/:id", this.deletePermission);
  }

  /**
   * 取得權限列表
   */
  private getPermissions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.permissionService.getPermissions();

    R.success(res, result);
  };

  /**
   * 建立權限
   */
  private createPermission = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(CreatePermissionRequestDto, req.body);

    await this.permissionService.createPermission(dto);

    R.success(res);
  };

  /**
   * 更新權限
   */
  private updatePermission = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdatePermissionRequestDto, req.body);

    await this.permissionService.updatePermission(Number(req.params.id), dto);

    R.success(res);
  };

  /**
   * 刪除權限
   */
  private deletePermission = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.permissionService.deletePermission(Number(req.params.id));

    R.success(res);
  };
}
