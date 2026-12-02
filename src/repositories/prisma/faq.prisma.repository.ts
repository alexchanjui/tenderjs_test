// src/repositories/prisma/faq.prisma.repository.ts
import type { Faq, FaqCategory } from "@prisma/client";
import type {
  CreateFaqCategoryRequestDto,
  CreateFaqRequestDto,
  UpdateFaqCategoryRequestDto,
  UpdateFaqRequestDto,
} from "../../dtos/faq.dto";
import type { IDbContext } from "../../types/db.context";
import type { IFaqRepository } from "../interface/faq.repository.interface";

export class FaqPrismaRepository implements IFaqRepository {
  constructor(private readonly ctx: IDbContext) {}

  /**
   * 取得目前組織的問答分類列表
   */
  public async findAllCategories(nodeId: string): Promise<FaqCategory[]> {
    return this.ctx.prisma.faqCategory.findMany({
      where: {
        vendorProfile: {
          nodeId,
        },
      },
      orderBy: {
        sortOrder: "asc",
      },
    });
  }

  /**
   * 取得目前組織的指定分類
   */
  public async findCategoryById(id: number, nodeId: string): Promise<FaqCategory | null> {
    return this.ctx.prisma.faqCategory.findFirst({
      where: {
        id,
        vendorProfile: {
          nodeId,
        },
      },
    });
  }

  /**
   * 新增問答分類
   */
  public async createCategory(
    vendorProfileId: string,
    data: CreateFaqCategoryRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.faqCategory.create({
      data: {
        vendorProfileId,
        title: data.title,
        isActive: data.isActive,
      },
    });
  }

  /**
   * 更新目前組織的問答分類
   */
  public async updateCategory(
    id: number,
    nodeId: string,
    data: UpdateFaqCategoryRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.faqCategory.update({
      where: {
        id,
        vendorProfile: {
          nodeId,
        },
      },
      data: {
        title: data.title,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  }

  /**
   * 刪除目前組織的問答分類
   */
  public async deleteCategory(id: number, nodeId: string): Promise<void> {
    await this.ctx.prisma.faqCategory.delete({
      where: {
        id,
        vendorProfile: {
          nodeId,
        },
      },
    });
  }

  /**
   * 取得目前組織指定分類的問答列表
   */
  public async findAllQa(categoryId: number, nodeId: string): Promise<Faq[]> {
    return this.ctx.prisma.faq.findMany({
      where: {
        categoryId,
        category: {
          vendorProfile: {
            nodeId,
          },
        },
      },
      orderBy: {
        sortOrder: "asc",
      },
    });
  }

  /**
   * 新增問答
   */
  public async createQa(data: CreateFaqRequestDto): Promise<void> {
    await this.ctx.prisma.faq.create({
      data: {
        categoryId: data.categoryId,
        title: data.title,
        content: data.content,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  }

  /**
   * 更新目前組織的問答
   */
  public async updateQa(id: number, nodeId: string, data: UpdateFaqRequestDto): Promise<void> {
    await this.ctx.prisma.faq.update({
      where: {
        id,
        category: {
          vendorProfile: {
            nodeId,
          },
        },
      },
      data: {
        categoryId: data.categoryId,
        title: data.title,
        content: data.content,
        sortOrder: data.sortOrder,
        isActive: data.isActive,
      },
    });
  }

  /**
   * 刪除目前組織的問答
   */
  public async deleteQa(id: number, nodeId: string): Promise<void> {
    await this.ctx.prisma.faq.delete({
      where: {
        id,
        category: {
          vendorProfile: {
            nodeId,
          },
        },
      },
    });
  }
}
