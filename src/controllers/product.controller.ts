// src/controllers/product.controller.ts
import { plainToInstance } from "class-transformer";
import { Router } from "express";
import type { Request, Response } from "express";
import { PaginationRequestDto } from "../dtos/pagination.dto";
import {
  CreateProductRequestDto,
  UpdateProductRequestDto,
  CreateProductPlanRequestDto,
  UpdateProductPlanRequestDto,
  CreateProductTicketTypeRequestDto,
  UpdateProductTicketTypeRequestDto,
  CreateProductSessionsRequestDto,
  UpdateProductSessionRequestDto,
} from "../dtos/product.dto";
import { validationMiddleware } from "../middlewares/validation.middleware";
import type { ProductService } from "../services/product.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class ProductController implements IController {
  public path = "/products";
  public router = Router();

  constructor(private readonly productService: ProductService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    // 商品
    this.router.get("/", validationMiddleware(PaginationRequestDto, "query"), this.getProducts);
    this.router.get("/:productId", this.getProductById);
    this.router.post("/", validationMiddleware(CreateProductRequestDto), this.createProduct);
    this.router.put(
      "/:productId",
      validationMiddleware(UpdateProductRequestDto),
      this.updateProduct,
    );

    // 商品方案
    this.router.get("/:productId/plans", this.getProductPlans);
    this.router.post(
      "/:productId/plans",
      validationMiddleware(CreateProductPlanRequestDto),
      this.createProductPlan,
    );
    this.router.put(
      "/:productId/plans/:planId",
      validationMiddleware(UpdateProductPlanRequestDto),
      this.updateProductPlan,
    );

    // 商品票種
    this.router.get("/plans/:planId/ticket-types", this.getProductTicketTypes);
    this.router.post(
      "/plans/:planId/ticket-types",
      validationMiddleware(CreateProductTicketTypeRequestDto),
      this.createProductTicketType,
    );
    this.router.put(
      "/plans/:planId/ticket-types/:ticketTypeId",
      validationMiddleware(UpdateProductTicketTypeRequestDto),
      this.updateProductTicketType,
    );

    // 商品梯次
    this.router.get("/plans/:planId/sessions", this.getProductSessions);
    this.router.post(
      "/plans/:planId/sessions",
      validationMiddleware(CreateProductSessionsRequestDto),
      this.createProductSessions,
    );
    this.router.put(
      "/plans/:planId/sessions/:sessionId",
      validationMiddleware(UpdateProductSessionRequestDto),
      this.updateProductSession,
    );
  }

  // ==========================================
  // 商品
  // ==========================================

  /**
   * 取得商品列表
   */
  private getProducts = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(PaginationRequestDto, req.query);

    const result = await this.productService.getProducts(dto);

    R.success(res, result);
  };

  /**
   * 取得商品詳細資訊
   */
  private getProductById = async (
    req: Request<{ productId: string }>,
    res: Response,
  ): Promise<void> => {
    const { productId } = req.params;

    const result = await this.productService.getProductById(productId);

    R.success(res, result);
  };

  /**
   * 建立商品
   */
  private createProduct = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(CreateProductRequestDto, req.body);

    await this.productService.createProduct(dto);

    R.success(res);
  };

  /**
   * 更新商品
   */
  private updateProduct = async (
    req: Request<{ productId: string }>,
    res: Response,
  ): Promise<void> => {
    const { productId } = req.params;
    const dto = plainToInstance(UpdateProductRequestDto, req.body);

    await this.productService.updateProduct(productId, dto);

    R.success(res);
  };

  // ==========================================
  // 商品方案
  // ==========================================

  /**
   * 取得商品方案列表
   */
  private getProductPlans = async (
    req: Request<{ productId: string }>,
    res: Response,
  ): Promise<void> => {
    const { productId } = req.params;

    const result = await this.productService.getProductPlans(productId);

    R.success(res, result);
  };

  /**
   * 建立商品方案
   */
  private createProductPlan = async (
    req: Request<{ productId: string }>,
    res: Response,
  ): Promise<void> => {
    const { productId } = req.params;
    const dto = plainToInstance(CreateProductPlanRequestDto, req.body);

    await this.productService.createProductPlan(productId, dto);

    R.success(res);
  };

  /**
   * 更新商品方案
   */
  private updateProductPlan = async (
    req: Request<{ productId: string; planId: string }>,
    res: Response,
  ): Promise<void> => {
    const { productId, planId } = req.params;
    const dto = plainToInstance(UpdateProductPlanRequestDto, req.body);

    await this.productService.updateProductPlan(productId, planId, dto);

    R.success(res);
  };

  // ==========================================
  // 商品票種
  // ==========================================

  /**
   * 取得方案票種列表
   */
  private getProductTicketTypes = async (
    req: Request<{ planId: string }>,
    res: Response,
  ): Promise<void> => {
    const { planId } = req.params;

    const result = await this.productService.getProductTicketTypes(planId);

    R.success(res, result);
  };

  /**
   * 建立方案票種
   */
  private createProductTicketType = async (
    req: Request<{ planId: string }>,
    res: Response,
  ): Promise<void> => {
    const { planId } = req.params;
    const dto = plainToInstance(CreateProductTicketTypeRequestDto, req.body);

    await this.productService.createProductTicketType(planId, dto);

    R.success(res);
  };

  /**
   * 更新方案票種
   */
  private updateProductTicketType = async (
    req: Request<{ planId: string; ticketTypeId: string }>,
    res: Response,
  ): Promise<void> => {
    const { planId, ticketTypeId } = req.params;
    const dto = plainToInstance(UpdateProductTicketTypeRequestDto, req.body);

    await this.productService.updateProductTicketType(planId, Number(ticketTypeId), dto);

    R.success(res);
  };

  // ==========================================
  // 商品梯次
  // ==========================================

  /**
   * 取得方案梯次列表
   */
  private getProductSessions = async (
    req: Request<{ planId: string }>,
    res: Response,
  ): Promise<void> => {
    const { planId } = req.params;

    const result = await this.productService.getProductSessions(planId);

    R.success(res, result);
  };

  /**
   * 批次建立方案梯次
   */
  private createProductSessions = async (
    req: Request<{ planId: string }>,
    res: Response,
  ): Promise<void> => {
    const { planId } = req.params;
    const dto = plainToInstance(CreateProductSessionsRequestDto, req.body);

    await this.productService.createProductSessions(planId, dto);

    R.success(res);
  };

  /**
   * 更新方案梯次
   */
  private updateProductSession = async (
    req: Request<{ planId: string; sessionId: string }>,
    res: Response,
  ): Promise<void> => {
    const { planId, sessionId } = req.params;
    const dto = plainToInstance(UpdateProductSessionRequestDto, req.body);

    await this.productService.updateProductSession(planId, sessionId, dto);

    R.success(res);
  };
}
