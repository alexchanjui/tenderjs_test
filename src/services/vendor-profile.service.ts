// src/services/vendor-profile.service.ts
import { plainToInstance } from "class-transformer";
import {
  VendorProfileResponseDto,
  type UpdateVendorProfileRequestDto,
} from "../dtos/vendor-profile.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";

export class VendorProfileService {
  constructor(private readonly ctx: IServiceContext) {}

  /**
   * 取得目前操作的節點 ID
   */
  private getCurrentNodeId(): string {
    const currentNodeId = this.ctx.currentNodeId;

    if (!currentNodeId) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "目前操作的業者不存在");
    }

    return currentNodeId;
  }

  /**
   * 取得業者品牌資訊
   */
  public async getVendorProfile(): Promise<VendorProfileResponseDto> {
    const currentNodeId = this.getCurrentNodeId();
    const profile = await this.ctx.repos.vendorProfile.findByNodeId(currentNodeId);

    if (!profile) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "業者資料不存在");
    }

    return plainToInstance(VendorProfileResponseDto, profile, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 更新業者品牌資訊
   */
  public async updateVendorProfile(data: UpdateVendorProfileRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();
    const profile = await this.ctx.repos.vendorProfile.findByNodeId(currentNodeId);

    if (!profile) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "業者資料不存在");
    }

    await this.ctx.repos.vendorProfile.update(currentNodeId, data);
  }
}
