// src/controllers/options.controller.ts
import { Router } from "express";
import type { Request, Response } from "express";
import type { OptionsService } from "../services/options.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class OptionsController implements IController {
  public path = "/options";
  public router = Router();

  constructor(private readonly optionsService: OptionsService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    this.router.get("/roles", this.getRoleOptions);
    this.router.get("/nodes", this.getNodeOptions);
    this.router.get("/faq-categories", this.getFaqCategoryOptions);
    this.router.get("/product-categories", this.getProductCategoryOptions);
    this.router.get("/product-tags", this.getProductTagOptions);
  }

  /**
   * 取得角色選項
   */
  private getRoleOptions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.optionsService.getRoleOptions();

    R.success(res, result);
  };

  /**
   * 取得組織節點選項
   */
  private getNodeOptions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.optionsService.getNodeOptions();

    R.success(res, result);
  };

  /**
   * 取得問題分類選項
   */
  private getFaqCategoryOptions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.optionsService.getFaqCategoryOptions();

    R.success(res, result);
  };

  /**
   * 取得商品分類選項
   */
  private getProductCategoryOptions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.optionsService.getProductCategoryOptions();

    R.success(res, result);
  };

  /**
   * 取得商品標籤選項
   */
  private getProductTagOptions = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.optionsService.getProductTagOptions();

    R.success(res, result);
  };
}
