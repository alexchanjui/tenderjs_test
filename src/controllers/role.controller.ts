// src/controllers/role.controller.ts
import { plainToInstance } from "class-transformer";
import { Router, type Request, type Response } from "express";
import { PaginationRequestDto } from "../dtos/pagination.dto";
import {
  CreateRoleRequestDto,
  UpdateRolePagesRequestDto,
  UpdateRoleRequestDto,
} from "../dtos/role.dto";
import { validationMiddleware } from "../middlewares/validation.middleware";
import type { RoleService } from "../services/role.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class RoleController implements IController {
  public path = "/roles";
  public router = Router();

  constructor(private readonly roleService: RoleService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    this.router.get("/", validationMiddleware(PaginationRequestDto, "query"), this.getRoles);

    this.router.post("/", validationMiddleware(CreateRoleRequestDto, "body"), this.createRole);

    this.router.put("/:id", validationMiddleware(UpdateRoleRequestDto, "body"), this.updateRole);

    this.router.delete("/:id", this.deleteRole);

    this.router.put(
      "/:id/pages",
      validationMiddleware(UpdateRolePagesRequestDto, "body"),
      this.updateRolePages,
    );
  }

  /**
   * 取得角色列表
   */
  private getRoles = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(PaginationRequestDto, req.query);

    const result = await this.roleService.getRoles(dto);

    R.success(res, result);
  };

  /**
   * 建立角色
   */
  private createRole = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(CreateRoleRequestDto, req.body);

    await this.roleService.createRole(dto);

    R.success(res);
  };

  /**
   * 更新角色
   */
  private updateRole = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdateRoleRequestDto, req.body);

    await this.roleService.updateRole(req.params.id, dto);

    R.success(res);
  };

  /**
   * 刪除角色
   */
  private deleteRole = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.roleService.deleteRole(req.params.id);

    R.success(res);
  };

  /**
   * 更新角色頁面權限
   */
  private updateRolePages = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdateRolePagesRequestDto, req.body);

    await this.roleService.updateRolePages(req.params.id, dto);

    R.success(res);
  };
}
