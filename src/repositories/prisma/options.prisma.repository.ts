// src/repositories/prisma/options.prisma.repository.ts
import type { FaqCategory, Role } from "@prisma/client";
import type { IDbContext } from "../../types/db.context";
import type { IOptionsRepository, NodeWithPages } from "../interface/options.repository.interface";

export class OptionsPrismaRepository implements IOptionsRepository {
  constructor(private readonly ctx: IDbContext) {}

  /**
   * 取得目前節點已啟用的角色
   */
  public async findAllRoles(nodeId: string): Promise<Role[]> {
    return this.ctx.prisma.role.findMany({
      where: {
        nodeId,
        isActive: true,
      },
    });
  }

  /**
   * 取得已啟用的組織與頁面授權
   */
  public async findAllNodes(): Promise<NodeWithPages[]> {
    return this.ctx.prisma.node.findMany({
      where: {
        isActive: true,
      },
      include: {
        nodePages: {
          where: {
            page: {
              isActive: true,
            },
          },
          include: {
            page: {
              select: {
                pageCode: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * 取得目前節點的問答分類
   */
  public async findAllFaqCategories(nodeId: string): Promise<FaqCategory[]> {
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
}
