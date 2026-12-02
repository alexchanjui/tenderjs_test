// src/controllers/faq.controller.ts
import { plainToInstance } from "class-transformer";
import { Router, type Request, type Response } from "express";
import {
  CreateFaqCategoryRequestDto,
  CreateFaqRequestDto,
  GetFaqsRequestDto,
  UpdateFaqCategoryRequestDto,
  UpdateFaqRequestDto,
} from "../dtos/faq.dto";
import { validationMiddleware } from "../middlewares/validation.middleware";
import type { FaqService } from "../services/faq.service";
import * as R from "../utils/response";
import type { IController } from "./interface/controller.interface";

export class FaqController implements IController {
  public path = "/";
  public router = Router();

  constructor(private readonly faqService: FaqService) {
    this.initializeRoutes();
  }

  /**
   * 初始化路由
   */
  private initializeRoutes(): void {
    // 問答分類
    this.router.get("/faq-categories", this.getCategories);
    this.router.post(
      "/faq-categories",
      validationMiddleware(CreateFaqCategoryRequestDto),
      this.createCategory,
    );
    this.router.put(
      "/faq-categories/:id",
      validationMiddleware(UpdateFaqCategoryRequestDto),
      this.updateCategory,
    );
    this.router.delete("/faq-categories/:id", this.deleteCategory);

    // 問答
    this.router.get("/faqs", validationMiddleware(GetFaqsRequestDto, "query"), this.getQaList);
    this.router.post("/faqs", validationMiddleware(CreateFaqRequestDto), this.createQa);
    this.router.put("/faqs/:id", validationMiddleware(UpdateFaqRequestDto), this.updateQa);
    this.router.delete("/faqs/:id", this.deleteQa);
  }

  /**
   * 取得問答分類列表
   */
  private getCategories = async (_req: Request, res: Response): Promise<void> => {
    const result = await this.faqService.getCategories();

    R.success(res, result);
  };

  /**
   * 新增問答分類
   */
  private createCategory = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(CreateFaqCategoryRequestDto, req.body);

    await this.faqService.createCategory(dto);

    R.success(res);
  };

  /**
   * 更新問答分類
   */
  private updateCategory = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdateFaqCategoryRequestDto, req.body);

    await this.faqService.updateCategory(Number(req.params.id), dto);

    R.success(res);
  };

  /**
   * 刪除問答分類
   */
  private deleteCategory = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.faqService.deleteCategory(Number(req.params.id));

    R.success(res);
  };

  /**
   * 取得問答列表
   */
  private getQaList = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(GetFaqsRequestDto, req.query);

    const result = await this.faqService.getQaList(dto.categoryId);

    R.success(res, result);
  };

  /**
   * 新增問答
   */
  private createQa = async (req: Request, res: Response): Promise<void> => {
    const dto = plainToInstance(CreateFaqRequestDto, req.body);

    await this.faqService.createQa(dto);

    R.success(res);
  };

  /**
   * 更新問答
   */
  private updateQa = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    const dto = plainToInstance(UpdateFaqRequestDto, req.body);

    await this.faqService.updateQa(Number(req.params.id), dto);

    R.success(res);
  };

  /**
   * 刪除問答
   */
  private deleteQa = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
    await this.faqService.deleteQa(Number(req.params.id));

    R.success(res);
  };
}
