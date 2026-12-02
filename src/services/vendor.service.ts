// src/services/vendor.service.ts
import { plainToInstance } from "class-transformer";
import { invalidateNodePages } from "../caches/nodePage.cache";
import { invalidateRolePages } from "../caches/rolePage.cache";
import type { PaginationRequestDto, PaginationResponseDto } from "../dtos/pagination.dto";
import {
  VendorResponseDto,
  type CreateVendorRequestDto,
  type UpdateVendorRequestDto,
} from "../dtos/vendor.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";
import { invalidateNodeSessions } from "../caches/session.cache";

export class VendorService {
  constructor(private readonly ctx: IServiceContext) {}

  /**
   * 取得業者列表（分頁）
   */
  public async getVendors(
    dto: PaginationRequestDto,
  ): Promise<PaginationResponseDto<VendorResponseDto>> {
    const { page, limit, keyword } = dto;
    const skip = (page - 1) * limit;

    const [vendors, total] = await this.ctx.repos.vendor.findAndCount({
      skip,
      take: limit,
      keyword,
    });

    return {
      data: plainToInstance(VendorResponseDto, vendors, {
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
   * 建立業者
   */
  public async createVendor(data: CreateVendorRequestDto): Promise<void> {
    const vendor = await this.ctx.repos.vendor.findByCode(data.code);

    if (vendor) {
      throw new AppError(ErrorCode.DUPLICATE, "組織代碼已存在");
    }

    const accountUser = await this.ctx.repos.user.findByAccount(data.admin.account);

    if (accountUser) {
      throw new AppError(ErrorCode.ACCOUNT_EXIST, "管理員帳號已存在");
    }

    const emailUser = await this.ctx.repos.user.findByEmail(data.admin.email);

    if (emailUser) {
      throw new AppError(ErrorCode.ACCOUNT_EXIST, "管理員 Email 已存在");
    }

    await this.ctx.repos.vendor.createWithAdmin(data);
  }

  /**
   * 更新業者
   */
  public async updateVendor(id: string, data: UpdateVendorRequestDto): Promise<void> {
    const vendor = await this.ctx.repos.vendor.findById(id);

    if (!vendor) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "業者不存在");
    }

    if (vendor.type === "OPERATOR") {
      throw new AppError(ErrorCode.FAIL, "營運資料不可透過業者管理修改");
    }

    await this.ctx.repos.vendor.update(id, data);

    // 停用業者後，撤銷使用該業者的所有登入
    if (data.isActive === false) {
      await invalidateNodeSessions(id);
    }
  }

  /**
   * 刪除業者
   */
  public async deleteVendor(id: string): Promise<void> {
    const vendor = await this.ctx.repos.vendor.findById(id);

    if (!vendor) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "業者不存在");
    }

    if (vendor.type === "OPERATOR") {
      throw new AppError(ErrorCode.FAIL, "營運節點不可刪除");
    }

    await this.ctx.repos.vendor.delete(id);

    // 清除組織的頁面權限快取，撤銷該組織使用者的所有登入
    await Promise.all([invalidateNodePages(id), invalidateNodeSessions(id)]);
  }

  /**
   * 更新業者頁面權限
   */
  public async updateVendorPages(id: string, pageCodes: number[]): Promise<void> {
    const vendor = await this.ctx.repos.vendor.findById(id);

    if (!vendor) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "業者不存在");
    }

    // 防止透過組織授權間接修改營運最高管理員的權限
    if (vendor.type === "OPERATOR") {
      throw new AppError(ErrorCode.FAIL, "營運頁面權限不可手動修改");
    }

    if (new Set(pageCodes).size !== pageCodes.length) {
      throw new AppError(ErrorCode.REQUEST_DATA, "頁面不可重複設定");
    }

    const pages = await this.ctx.repos.page.findByCodes(pageCodes);

    if (pages.length !== pageCodes.length) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "部分頁面不存在");
    }

    await this.ctx.repos.vendor.updatePages(
      id,
      pages.map((page) => ({
        pageId: page.id,
      })),
    );

    // 組織與角色授權都有變更，因此一起清除舊快取
    const roles = await this.ctx.repos.role.findByNodeId(id);

    await Promise.all([
      invalidateNodePages(id),
      ...roles.map((role) => invalidateRolePages(role.id)),
    ]);
  }
}
