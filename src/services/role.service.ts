// src/services/role.service.ts
import { plainToInstance } from "class-transformer";
import { invalidateRolePages } from "../caches/rolePage.cache";
import type { PaginationRequestDto, PaginationResponseDto } from "../dtos/pagination.dto";
import {
  RoleResponseDto,
  type CreateRoleRequestDto,
  type UpdateRoleRequestDto,
  type UpdateRolePagesRequestDto,
} from "../dtos/role.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";
import { invalidateRoleSessions } from "../caches/session.cache";

export class RoleService {
  constructor(private readonly ctx: IServiceContext) {}

  /**
   * 取得目前操作的節點 ID
   */
  private getCurrentNodeId(): string {
    const currentNodeId = this.ctx.currentNodeId;

    if (!currentNodeId) {
      throw new AppError(ErrorCode.UNAUTH, "使用者未登入");
    }

    return currentNodeId;
  }

  /**
   * 取得角色列表（分頁）
   */
  public async getRoles(
    dto: PaginationRequestDto,
  ): Promise<PaginationResponseDto<RoleResponseDto>> {
    const { page, limit, keyword } = dto;
    const skip = (page - 1) * limit;
    const currentNodeId = this.getCurrentNodeId();

    const [roles, total] = await this.ctx.repos.role.findAndCount({
      skip,
      take: limit,
      keyword,
      nodeId: currentNodeId,
    });

    const data = roles.map((role) => ({
      ...role,
      userCount: role._count.users,
      pageCodes: role.rolePages.map((rolePage) => rolePage.page.pageCode),
    }));

    return {
      data: plainToInstance(RoleResponseDto, data, {
        excludeExtraneousValues: true,
      }),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 建立角色
   */
  public async createRole(data: CreateRoleRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    // 檢查目前節點內的角色名稱是否重複
    const role = await this.ctx.repos.role.findByName(data.name, currentNodeId);

    if (role) {
      throw new AppError(ErrorCode.DUPLICATE, "角色名稱已存在");
    }

    await this.ctx.repos.role.create({
      name: data.name,
      description: data.description,
      nodeId: currentNodeId,
    });
  }

  /**
   * 更新角色
   */
  public async updateRole(id: string, data: UpdateRoleRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();
    const role = await this.ctx.repos.role.findById(id);

    if (!role) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "角色不存在");
    }

    // 只能修改目前操作節點的角色
    if (role.nodeId !== currentNodeId) {
      throw new AppError(ErrorCode.FAIL, "不可修改其他組織的角色");
    }

    if (role.isSuperAdmin) {
      throw new AppError(ErrorCode.FAIL, "最高管理員角色不可修改");
    }

    // 名稱有變更時，檢查同一節點內是否重複
    if (data.name !== undefined && data.name !== role.name) {
      const existingRole = await this.ctx.repos.role.findByName(data.name, currentNodeId);

      if (existingRole && existingRole.id !== role.id) {
        throw new AppError(ErrorCode.DUPLICATE, "角色名稱已存在");
      }
    }

    await this.ctx.repos.role.update(id, data);

    // 停用角色後，撤銷使用該角色的所有登入
    if (data.isActive === false) {
      await invalidateRoleSessions(id);
    }
  }

  /**
   * 刪除角色
   */
  public async deleteRole(id: string): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();
    const role = await this.ctx.repos.role.findById(id);

    if (!role) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "角色不存在");
    }

    // 只能刪除目前操作節點的角色
    if (role.nodeId !== currentNodeId) {
      throw new AppError(ErrorCode.FAIL, "不可刪除其他組織的角色");
    }

    if (role.isSuperAdmin) {
      throw new AppError(ErrorCode.REQUEST_DATA, "最高管理員角色不可刪除");
    }

    if (role._count.users > 0) {
      throw new AppError(ErrorCode.FAIL, `此角色仍有 ${role._count.users} 位使用者使用，無法刪除`);
    }

    await this.ctx.repos.role.delete(id);

    // 清除角色的頁面權限快取，並撤銷使用該角色的所有登入
    await Promise.all([invalidateRolePages(id), invalidateRoleSessions(id)]);
  }

  /**
   * 更新角色頁面權限
   */
  public async updateRolePages(roleId: string, dto: UpdateRolePagesRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();
    const role = await this.ctx.repos.role.findById(roleId);

    if (!role) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "角色不存在");
    }

    // 只能設定目前操作節點的角色權限
    if (role.nodeId !== currentNodeId) {
      throw new AppError(ErrorCode.FAIL, "不可設定其他組織的角色權限");
    }

    if (role.isSuperAdmin) {
      throw new AppError(ErrorCode.FAIL, "最高管理員權限不可手動修改");
    }

    if (new Set(dto.pageCodes).size !== dto.pageCodes.length) {
      throw new AppError(ErrorCode.REQUEST_DATA, "頁面不可重複設定");
    }

    // 查詢指定頁面，並取得儲存權限需要的頁面 ID
    const pages = await this.ctx.repos.page.findByCodes(dto.pageCodes);

    if (pages.length !== dto.pageCodes.length) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "頁面不存在");
    }

    // 取得目前節點已授權的頁面
    const node = await this.ctx.repos.vendor.findById(currentNodeId);

    if (!node) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "組織節點不存在");
    }

    const nodePageCodes = new Set(node.nodePages.map((nodePage) => nodePage.page.pageCode));

    if (dto.pageCodes.some((pageCode) => !nodePageCodes.has(pageCode))) {
      throw new AppError(ErrorCode.FAIL, "角色頁面權限不可超出組織授權範圍");
    }

    await this.ctx.repos.role.updatePages(
      roleId,
      pages.map((page) => ({
        pageId: page.id,
      })),
    );

    // 清除舊的角色權限快取，下次讀取時取得最新權限
    await invalidateRolePages(roleId);
  }
}
