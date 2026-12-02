// src/services/faq.service.ts
import { plainToInstance } from "class-transformer";
import {
  FaqCategoryResponseDto,
  FaqResponseDto,
  type CreateFaqCategoryRequestDto,
  type CreateFaqRequestDto,
  type UpdateFaqCategoryRequestDto,
  type UpdateFaqRequestDto,
} from "../dtos/faq.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";

export class FaqService {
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
   * 取得問答分類列表
   */
  public async getCategories(): Promise<FaqCategoryResponseDto[]> {
    const currentNodeId = this.getCurrentNodeId();
    const categories = await this.ctx.repos.faq.findAllCategories(currentNodeId);

    return plainToInstance(FaqCategoryResponseDto, categories, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 新增問答分類
   */
  public async createCategory(data: CreateFaqCategoryRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();
    const profile = await this.ctx.repos.vendorProfile.findByNodeId(currentNodeId);

    if (!profile) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "業者資料不存在");
    }

    await this.ctx.repos.faq.createCategory(profile.id, data);
  }

  /**
   * 更新問答分類
   */
  public async updateCategory(id: number, data: UpdateFaqCategoryRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.faq.updateCategory(id, currentNodeId, data);
  }

  /**
   * 刪除問答分類
   */
  public async deleteCategory(id: number): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.faq.deleteCategory(id, currentNodeId);
  }

  /**
   * 取得問答列表
   */
  public async getQaList(categoryId: number): Promise<FaqResponseDto[]> {
    const currentNodeId = this.getCurrentNodeId();
    const qaList = await this.ctx.repos.faq.findAllQa(categoryId, currentNodeId);

    return plainToInstance(FaqResponseDto, qaList, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 新增問答
   */
  public async createQa(data: CreateFaqRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    // 確認指定分類存在，且屬於目前組織
    const category = await this.ctx.repos.faq.findCategoryById(data.categoryId, currentNodeId);

    if (!category) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "問答分類不存在");
    }

    await this.ctx.repos.faq.createQa(data);
  }

  /**
   * 更新問答
   */
  public async updateQa(id: number, data: UpdateFaqRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    // 指定新分類時，確認分類存在且屬於目前組織
    if (data.categoryId !== undefined) {
      const category = await this.ctx.repos.faq.findCategoryById(data.categoryId, currentNodeId);

      if (!category) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "問答分類不存在");
      }
    }

    await this.ctx.repos.faq.updateQa(id, currentNodeId, data);
  }

  /**
   * 刪除問答
   */
  public async deleteQa(id: number): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.faq.deleteQa(id, currentNodeId);
  }
}
