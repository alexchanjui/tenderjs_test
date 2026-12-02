// src/services/permission.service.ts
import { plainToInstance } from "class-transformer";
import {
  PermissionResponseDto,
  type CreatePermissionRequestDto,
  type UpdatePermissionRequestDto,
} from "../dtos/permission.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";
import cacheInitService from "./cache-init.service";

export class PermissionService {
  constructor(private readonly ctx: IServiceContext) {}

  /**
   * 取得權限列表
   */
  public async getPermissions(): Promise<PermissionResponseDto[]> {
    const permissions = await this.ctx.repos.permission.findAll();

    return plainToInstance(PermissionResponseDto, permissions, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 建立權限
   */
  public async createPermission(data: CreatePermissionRequestDto): Promise<void> {
    // 有指定頁面時，確認頁面存在
    if (data.pageId != null) {
      const page = await this.ctx.repos.page.findById(data.pageId);

      if (!page) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "頁面不存在");
      }
    }

    const permission = await this.ctx.repos.permission.findByName(data.name);

    if (permission) {
      throw new AppError(ErrorCode.DUPLICATE, "權限名稱已存在");
    }

    await this.ctx.repos.permission.create(data);

    // API 規則有異動，重新載入快取
    await cacheInitService.reloadPermissionRules();
  }

  /**
   * 更新權限
   */
  public async updatePermission(id: number, data: UpdatePermissionRequestDto): Promise<void> {
    const permission = await this.ctx.repos.permission.findById(id);

    if (!permission) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "權限不存在");
    }

    // 名稱有變更時，檢查是否與其他權限重複
    if (data.name !== undefined && data.name !== permission.name) {
      const existingPermission = await this.ctx.repos.permission.findByName(data.name);

      if (existingPermission && existingPermission.id !== id) {
        throw new AppError(ErrorCode.DUPLICATE, "權限名稱已存在");
      }
    }

    if (data.pageId != null) {
      const page = await this.ctx.repos.page.findById(data.pageId);

      if (!page) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "頁面不存在");
      }
    }

    await this.ctx.repos.permission.update(id, data);

    await cacheInitService.reloadPermissionRules();
  }

  /**
   * 刪除權限
   */
  public async deletePermission(id: number): Promise<void> {
    await this.ctx.repos.permission.delete(id);

    await cacheInitService.reloadPermissionRules();
  }
}
