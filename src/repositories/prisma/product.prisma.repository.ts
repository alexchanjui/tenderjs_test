// src/repositories/prisma/product.prisma.repository.ts
import type { ProductPlan, ProductTicketType, ProductSession } from "@prisma/client";
import type {
  CreateProductRequestDto,
  UpdateProductRequestDto,
  CreateProductPlanRequestDto,
  UpdateProductPlanRequestDto,
  CreateProductTicketTypeRequestDto,
  UpdateProductTicketTypeRequestDto,
  ProductSessionItemDto,
  UpdateProductSessionRequestDto,
} from "../../dtos/product.dto";
import type { IDbContext } from "../../types/db.context";
import type {
  IProductRepository,
  ProductWithCategory,
  ProductWithDetails,
} from "../interface/product.repository.interface";

export class ProductPrismaRepository implements IProductRepository {
  constructor(private readonly ctx: IDbContext) {}

  // ==========================================
  // 商品
  // ==========================================

  /**
   * 取得商品列表（分頁）
   */
  public async findProductsAndCount(params: {
    skip: number;
    take: number;
    keyword?: string;
    nodeId: string;
  }): Promise<[ProductWithCategory[], number]> {
    const { skip, take, keyword, nodeId } = params;

    const where = {
      nodeId,
      ...(keyword && {
        name: {
          contains: keyword,
        },
      }),
    };

    return this.ctx.prisma.$transaction([
      this.ctx.prisma.product.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      this.ctx.prisma.product.count({
        where,
      }),
    ]);
  }

  /**
   * 取得商品詳細資訊，並限定所屬組織
   */
  public async findProductById(
    productId: string,
    nodeId: string,
  ): Promise<ProductWithDetails | null> {
    return this.ctx.prisma.product.findFirst({
      where: {
        id: productId,
        nodeId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        images: {
          orderBy: {
            sortOrder: "asc",
          },
        },
        tags: {
          orderBy: {
            tagId: "asc",
          },
          include: {
            tag: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * 建立商品、圖片與標籤
   */
  public async createProduct(data: CreateProductRequestDto & { nodeId: string }): Promise<void> {
    await this.ctx.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          nodeId: data.nodeId,
          type: data.type,
          name: data.name,
          categoryId: data.categoryId,
          city: data.city,
          address: data.address,
          coverImage: data.coverImage,
          content: data.content,
          isPublished: false,
          publishAt: null,
        },
      });

      if (data.images?.length) {
        await tx.productImage.createMany({
          data: data.images.map((image, index) => ({
            productId: product.id,
            imageUrl: image.imageUrl,
            sortOrder: image.sortOrder ?? index + 1,
          })),
        });
      }

      if (data.tagIds?.length) {
        await tx.productTagRelation.createMany({
          data: data.tagIds.map((tagId) => ({
            productId: product.id,
            tagId,
          })),
        });
      }
    });
  }

  /**
   * 更新商品
   */
  public async updateProduct(
    productId: string,
    nodeId: string,
    data: UpdateProductRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.$transaction(async (tx) => {
      // 先更新商品，確認商品屬於目前操作的組織
      await tx.product.update({
        where: {
          id: productId,
          nodeId,
        },
        data: {
          type: data.type,
          name: data.name,
          categoryId: data.categoryId,
          city: data.city,
          address: data.address,
          coverImage: data.coverImage,
          content: data.content,
          isPublished: data.isPublished,
          publishAt:
            data.publishAt === undefined
              ? undefined
              : data.publishAt === null
                ? null
                : new Date(data.publishAt),
        },
      });

      // 未傳入則保留；空陣列則清空圖片
      if (data.images != null) {
        await tx.productImage.deleteMany({
          where: {
            productId,
          },
        });

        if (data.images.length > 0) {
          await tx.productImage.createMany({
            data: data.images.map((image, index) => ({
              productId,
              imageUrl: image.imageUrl,
              sortOrder: image.sortOrder ?? index + 1,
            })),
          });
        }
      }

      // 未傳入則保留；空陣列則清空標籤
      if (data.tagIds != null) {
        await tx.productTagRelation.deleteMany({
          where: {
            productId,
          },
        });

        if (data.tagIds.length > 0) {
          await tx.productTagRelation.createMany({
            data: data.tagIds.map((tagId) => ({
              productId,
              tagId,
            })),
          });
        }
      }
    });
  }

  /**
   * 確認商品是否已有方案
   */
  public async hasProductPlans(productId: string, nodeId: string): Promise<boolean> {
    const plan = await this.ctx.prisma.productPlan.findFirst({
      where: {
        productId,
        product: {
          nodeId,
        },
      },
      select: {
        id: true,
      },
    });

    return plan !== null;
  }

  // ==========================================
  // 商品方案
  // ==========================================

  /**
   * 取得商品方案列表
   */
  public async findPlans(productId: string, nodeId: string): Promise<ProductPlan[]> {
    return this.ctx.prisma.productPlan.findMany({
      where: {
        productId,
        product: {
          nodeId,
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  /**
   * 取得商品方案
   */
  public async findPlanById(
    planId: string,
    productId: string,
    nodeId: string,
  ): Promise<ProductPlan | null> {
    return this.ctx.prisma.productPlan.findFirst({
      where: {
        id: planId,
        productId,
        product: {
          nodeId,
        },
      },
    });
  }

  /**
   * 建立商品方案
   */
  public async createPlan(
    productId: string,
    nodeId: string,
    data: CreateProductPlanRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.productPlan.create({
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive ?? true,
        product: {
          connect: {
            id: productId,
            nodeId,
          },
        },
      },
    });
  }

  /**
   * 更新商品方案
   */
  public async updatePlan(
    planId: string,
    productId: string,
    nodeId: string,
    data: UpdateProductPlanRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.productPlan.update({
      where: {
        id: planId,
        productId,
        product: {
          nodeId,
        },
      },
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
      },
    });
  }

  /**
   * 確認商品是否有可販售的方案
   */
  public async hasBookablePlan(
    productId: string,
    nodeId: string,
    availableAfter: Date,
  ): Promise<boolean> {
    const plan = await this.ctx.prisma.productPlan.findFirst({
      where: {
        productId,
        product: {
          nodeId,
        },
        isActive: true,
        ticketTypes: {
          some: {},
        },
        sessions: {
          some: {
            // 開始前 24 小時截止，因此梯次必須晚於檢查時間加 24 小時
            startAt: {
              gt: new Date(availableAfter.getTime() + 24 * 60 * 60 * 1000),
            },
          },
        },
      },
      select: {
        id: true,
      },
    });

    return plan !== null;
  }

  // ==========================================
  // 商品票種
  // ==========================================

  /**
   * 取得方案票種列表
   */
  public async findTicketTypes(planId: string, nodeId: string): Promise<ProductTicketType[]> {
    return this.ctx.prisma.productTicketType.findMany({
      where: {
        planId,
        plan: {
          product: {
            nodeId,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });
  }

  /**
   * 建立票種
   */
  public async createTicketType(
    planId: string,
    nodeId: string,
    data: CreateProductTicketTypeRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.productTicketType.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        plan: {
          connect: {
            id: planId,
            product: {
              nodeId,
            },
          },
        },
      },
    });
  }

  /**
   * 更新票種
   */
  public async updateTicketType(
    planId: string,
    ticketTypeId: number,
    nodeId: string,
    data: UpdateProductTicketTypeRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.productTicketType.update({
      where: {
        id: ticketTypeId,
        planId,
        plan: {
          product: {
            nodeId,
          },
        },
      },
      data: {
        name: data.name,
        description: data.description,
      },
    });
  }

  // ==========================================
  // 商品梯次
  // ==========================================

  /**
   * 取得方案梯次列表
   */
  public async findSessions(planId: string, nodeId: string): Promise<ProductSession[]> {
    return this.ctx.prisma.productSession.findMany({
      where: {
        planId,
        plan: {
          product: {
            nodeId,
          },
        },
      },
      orderBy: {
        startAt: "asc",
      },
    });
  }

  /**
   * 取得梯次，並確認所屬方案與組織
   */
  public async findSessionById(
    planId: string,
    sessionId: string,
    nodeId: string,
  ): Promise<ProductSession | null> {
    return this.ctx.prisma.productSession.findFirst({
      where: {
        id: sessionId,
        planId,
        plan: {
          product: {
            nodeId,
          },
        },
      },
    });
  }

  /**
   * 批次建立方案梯次
   */
  public async createSessions(
    planId: string,
    nodeId: string,
    data: ProductSessionItemDto[],
  ): Promise<void> {
    await this.ctx.prisma.productPlan.update({
      where: {
        id: planId,
        product: {
          nodeId,
        },
      },
      data: {
        sessions: {
          createMany: {
            data: data.map((session) => ({
              startAt: new Date(session.startAt),
              endAt: new Date(session.endAt),
              capacity: session.capacity,
            })),
          },
        },
      },
    });
  }

  /**
   * 更新梯次
   */
  public async updateSession(
    planId: string,
    sessionId: string,
    nodeId: string,
    data: UpdateProductSessionRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.productSession.update({
      where: {
        id: sessionId,
        planId,
        plan: {
          product: {
            nodeId,
          },
        },
      },
      data: {
        startAt: data.startAt !== undefined ? new Date(data.startAt) : undefined,
        endAt: data.endAt !== undefined ? new Date(data.endAt) : undefined,
        capacity: data.capacity,
      },
    });
  }
}
