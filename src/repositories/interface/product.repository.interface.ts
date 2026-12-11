// src/repositories/interface/product.repository.interface.ts
import type { Prisma, ProductPlan, ProductTicketType, ProductSession } from "@prisma/client";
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

/**
 * 包含分類的商品列表資料
 */
export type ProductWithCategory = Prisma.ProductGetPayload<{
  include: {
    category: {
      select: {
        id: true;
        name: true;
      };
    };
  };
}>;

/**
 * 包含分類、圖片與標籤的商品詳細資料
 */
export type ProductWithDetails = Prisma.ProductGetPayload<{
  include: {
    category: {
      select: {
        id: true;
        name: true;
      };
    };
    images: true;
    tags: {
      include: {
        tag: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
  };
}>;

export interface IProductRepository {
  // 商品
  findProductsAndCount(params: {
    skip: number;
    take: number;
    keyword?: string;
    nodeId: string;
  }): Promise<[ProductWithCategory[], number]>;
  findProductById(productId: string, nodeId: string): Promise<ProductWithDetails | null>;
  createProduct(data: CreateProductRequestDto & { nodeId: string }): Promise<void>;
  updateProduct(productId: string, nodeId: string, data: UpdateProductRequestDto): Promise<void>;
  hasProductPlans(productId: string, nodeId: string): Promise<boolean>;
  hasBookablePlan(productId: string, nodeId: string, availableAfter: Date): Promise<boolean>;

  // 商品方案
  findPlans(productId: string, nodeId: string): Promise<ProductPlan[]>;
  findPlanById(planId: string, productId: string, nodeId: string): Promise<ProductPlan | null>;
  createPlan(productId: string, nodeId: string, data: CreateProductPlanRequestDto): Promise<void>;
  updatePlan(
    planId: string,
    productId: string,
    nodeId: string,
    data: UpdateProductPlanRequestDto,
  ): Promise<void>;

  // 商品票種
  findTicketTypes(planId: string, nodeId: string): Promise<ProductTicketType[]>;
  createTicketType(
    planId: string,
    nodeId: string,
    data: CreateProductTicketTypeRequestDto,
  ): Promise<void>;
  updateTicketType(
    planId: string,
    ticketTypeId: number,
    nodeId: string,
    data: UpdateProductTicketTypeRequestDto,
  ): Promise<void>;

  // 商品梯次
  findSessions(planId: string, nodeId: string): Promise<ProductSession[]>;
  findSessionById(
    planId: string,
    sessionId: string,
    nodeId: string,
  ): Promise<ProductSession | null>;
  createSessions(planId: string, nodeId: string, data: ProductSessionItemDto[]): Promise<void>;
  updateSession(
    planId: string,
    sessionId: string,
    nodeId: string,
    data: UpdateProductSessionRequestDto,
  ): Promise<void>;
}
