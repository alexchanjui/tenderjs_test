// src/services/product.service.ts
import { plainToInstance } from "class-transformer";
import type { PaginationRequestDto, PaginationResponseDto } from "../dtos/pagination.dto";
import {
  ProductListResponseDto,
  ProductResponseDto,
  ProductPlanResponseDto,
  ProductTicketTypeResponseDto,
  ProductSessionResponseDto,
  type CreateProductRequestDto,
  type UpdateProductRequestDto,
  type CreateProductPlanRequestDto,
  type UpdateProductPlanRequestDto,
  type CreateProductTicketTypeRequestDto,
  type UpdateProductTicketTypeRequestDto,
  type CreateProductSessionsRequestDto,
  type UpdateProductSessionRequestDto,
} from "../dtos/product.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";
import { hasRichTextContent, sanitizeRichText } from "../utils/html";

export class ProductService {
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

  // ==========================================
  // 商品
  // ==========================================

  /**
   * 取得商品列表（分頁）
   */
  public async getProducts(
    dto: PaginationRequestDto,
  ): Promise<PaginationResponseDto<ProductListResponseDto>> {
    const { page, limit, keyword } = dto;
    const skip = (page - 1) * limit;
    const currentNodeId = this.getCurrentNodeId();

    const [products, total] = await this.ctx.repos.product.findProductsAndCount({
      skip,
      take: limit,
      keyword,
      nodeId: currentNodeId,
    });

    return {
      data: plainToInstance(ProductListResponseDto, products, {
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
   * 取得商品詳細資訊
   */
  public async getProductById(productId: string): Promise<ProductResponseDto> {
    const currentNodeId = this.getCurrentNodeId();

    const product = await this.ctx.repos.product.findProductById(productId, currentNodeId);

    if (!product) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "商品不存在");
    }

    return plainToInstance(
      ProductResponseDto,
      {
        ...product,
        tags: product.tags.map((relation) => relation.tag),
      },
      {
        excludeExtraneousValues: true,
      },
    );
  }

  /**
   * 建立商品
   */
  public async createProduct(data: CreateProductRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    // 有傳入商品內容時，先清理 HTML 再儲存
    if (data.content != null) {
      data = {
        ...data,
        content: sanitizeRichText(data.content),
      };
    }

    // 有指定分類時，確認分類存在
    if (data.categoryId != null) {
      const category = await this.ctx.repos.productCategory.findById(data.categoryId);

      if (!category) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "商品分類不存在");
      }
    }

    // 有指定標籤時，確認標籤皆存在
    if (data.tagIds?.length) {
      const tags = await this.ctx.repos.productTag.findByIds(data.tagIds);

      if (tags.length !== data.tagIds.length) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "部分商品標籤不存在");
      }
    }

    await this.ctx.repos.product.createProduct({
      ...data,
      nodeId: currentNodeId,
    });
  }

  /**
   * 更新商品
   */
  public async updateProduct(productId: string, data: UpdateProductRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    const product = await this.ctx.repos.product.findProductById(productId, currentNodeId);

    if (!product) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "商品不存在");
    }

    // 未傳入則保留原值；null 則清除內容
    if (data.content != null) {
      data = {
        ...data,
        content: sanitizeRichText(data.content),
      };
    }

    // 商品已有方案時，不可變更類型
    if (data.type !== undefined && data.type !== product.type) {
      const hasPlans = await this.ctx.repos.product.hasProductPlans(productId, currentNodeId);

      if (hasPlans) {
        throw new AppError(ErrorCode.FAIL, "商品已有方案，不可變更商品類型");
      }
    }

    // 有指定分類時，確認分類存在
    if (data.categoryId != null) {
      const category = await this.ctx.repos.productCategory.findById(data.categoryId);

      if (!category) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "商品分類不存在");
      }
    }

    // 有指定標籤時，確認標籤皆存在
    if (data.tagIds?.length) {
      const tags = await this.ctx.repos.productTag.findByIds(data.tagIds);

      if (tags.length !== data.tagIds.length) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "部分商品標籤不存在");
      }
    }

    const now = new Date();
    const isPublished = data.isPublished ?? product.isPublished;

    let publishAt = product.publishAt;

    if (!isPublished) {
      // 下架時清除排程時間
      publishAt = null;
    } else if (data.isPublished === true || data.publishAt !== undefined) {
      // 明確要求上架但沒有指定時間，視為立即上架
      publishAt = data.publishAt != null ? new Date(data.publishAt) : now;
    }

    if (isPublished) {
      // 使用更新後的欄位檢查；未傳入時才使用原本資料
      const categoryId = data.categoryId !== undefined ? data.categoryId : product.categoryId;

      const city = data.city !== undefined ? data.city : product.city;

      const coverImage = data.coverImage !== undefined ? data.coverImage : product.coverImage;

      const content = data.content !== undefined ? data.content : product.content;

      if (categoryId == null) {
        throw new AppError(ErrorCode.REQUEST_DATA, "上架前請設定商品分類");
      }

      if (!city?.trim()) {
        throw new AppError(ErrorCode.REQUEST_DATA, "上架前請設定縣市");
      }

      if (!coverImage?.trim()) {
        throw new AppError(ErrorCode.REQUEST_DATA, "上架前請設定封面圖片");
      }

      if (!hasRichTextContent(content)) {
        throw new AppError(ErrorCode.REQUEST_DATA, "上架前請填寫商品內容");
      }

      // 排程商品以預計上架時間檢查，已上架商品以目前時間檢查
      const availableAfter = publishAt && publishAt.getTime() > now.getTime() ? publishAt : now;

      const hasBookablePlan = await this.ctx.repos.product.hasBookablePlan(
        productId,
        currentNodeId,
        availableAfter,
      );

      if (!hasBookablePlan) {
        throw new AppError(
          ErrorCode.REQUEST_DATA,
          "上架前至少需要一個啟用方案，且該方案須有票種及上架時仍可預訂的梯次",
        );
      }

      publishAt ??= now;
    }

    await this.ctx.repos.product.updateProduct(productId, currentNodeId, {
      ...data,
      isPublished,
      publishAt: publishAt?.toISOString() ?? null,
    });
  }

  // ==========================================
  // 商品方案
  // ==========================================

  /**
   * 取得商品方案列表
   */
  public async getProductPlans(productId: string): Promise<ProductPlanResponseDto[]> {
    const currentNodeId = this.getCurrentNodeId();

    const plans = await this.ctx.repos.product.findPlans(productId, currentNodeId);

    return plainToInstance(ProductPlanResponseDto, plans, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 建立商品方案
   */
  public async createProductPlan(
    productId: string,
    data: CreateProductPlanRequestDto,
  ): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.product.createPlan(productId, currentNodeId, data);
  }

  /**
   * 更新商品方案
   */
  public async updateProductPlan(
    productId: string,
    planId: string,
    data: UpdateProductPlanRequestDto,
  ): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.product.updatePlan(planId, productId, currentNodeId, data);
  }

  // ==========================================
  // 商品票種
  // ==========================================

  /**
   * 取得方案票種列表
   */
  public async getProductTicketTypes(planId: string): Promise<ProductTicketTypeResponseDto[]> {
    const currentNodeId = this.getCurrentNodeId();

    const ticketTypes = await this.ctx.repos.product.findTicketTypes(planId, currentNodeId);

    const data = ticketTypes.map((ticketType) => ({
      ...ticketType,
      price: ticketType.price.toFixed(2),
    }));

    return plainToInstance(ProductTicketTypeResponseDto, data, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 建立方案票種
   */
  public async createProductTicketType(
    planId: string,
    data: CreateProductTicketTypeRequestDto,
  ): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.product.createTicketType(planId, currentNodeId, data);
  }

  /**
   * 更新方案票種
   */
  public async updateProductTicketType(
    planId: string,
    ticketTypeId: number,
    data: UpdateProductTicketTypeRequestDto,
  ): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    await this.ctx.repos.product.updateTicketType(planId, ticketTypeId, currentNodeId, data);
  }

  // ==========================================
  // 商品梯次
  // ==========================================

  /**
   * 取得方案梯次列表
   */
  public async getProductSessions(planId: string): Promise<ProductSessionResponseDto[]> {
    const currentNodeId = this.getCurrentNodeId();

    const sessions = await this.ctx.repos.product.findSessions(planId, currentNodeId);

    const data = sessions.map((session) => ({
      ...session,
      // 開始前 24 小時停止預訂
      bookingDeadline: new Date(session.startAt.getTime() - 24 * 60 * 60 * 1000),
    }));

    return plainToInstance(ProductSessionResponseDto, data, {
      excludeExtraneousValues: true,
    });
  }

  /**
   * 建立方案梯次
   */
  public async createProductSessions(
    planId: string,
    data: CreateProductSessionsRequestDto,
  ): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    for (const [index, session] of data.sessions.entries()) {
      const startAt = new Date(session.startAt);
      const endAt = new Date(session.endAt);

      if (endAt.getTime() <= startAt.getTime()) {
        throw new AppError(
          ErrorCode.REQUEST_DATA,
          `第 ${index + 1} 個梯次的結束時間必須晚於開始時間`,
        );
      }
    }

    await this.ctx.repos.product.createSessions(planId, currentNodeId, data.sessions);
  }

  /**
   * 更新方案梯次
   */
  public async updateProductSession(
    planId: string,
    sessionId: string,
    data: UpdateProductSessionRequestDto,
  ): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    const session = await this.ctx.repos.product.findSessionById(planId, sessionId, currentNodeId);

    if (!session) {
      throw new AppError(ErrorCode.DATA_NOT_FOUND, "梯次不存在");
    }

    // 只修改其中一個時間時，搭配原本的時間一起檢查
    const startAt = data.startAt !== undefined ? new Date(data.startAt) : session.startAt;

    const endAt = data.endAt !== undefined ? new Date(data.endAt) : session.endAt;

    if (endAt.getTime() <= startAt.getTime()) {
      throw new AppError(ErrorCode.REQUEST_DATA, "結束時間必須晚於開始時間");
    }

    await this.ctx.repos.product.updateSession(planId, sessionId, currentNodeId, data);
  }
}
