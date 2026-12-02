// src/repositories/interface/faq.repository.interface.ts
import type { Faq, FaqCategory } from "@prisma/client";
import type {
  CreateFaqCategoryRequestDto,
  CreateFaqRequestDto,
  UpdateFaqCategoryRequestDto,
  UpdateFaqRequestDto,
} from "../../dtos/faq.dto";

export interface IFaqRepository {
  // 問答分類
  findAllCategories(nodeId: string): Promise<FaqCategory[]>;
  findCategoryById(id: number, nodeId: string): Promise<FaqCategory | null>;
  createCategory(vendorProfileId: string, data: CreateFaqCategoryRequestDto): Promise<void>;
  updateCategory(id: number, nodeId: string, data: UpdateFaqCategoryRequestDto): Promise<void>;
  deleteCategory(id: number, nodeId: string): Promise<void>;

  // 問答
  findAllQa(categoryId: number, nodeId: string): Promise<Faq[]>;
  createQa(data: CreateFaqRequestDto): Promise<void>;
  updateQa(id: number, nodeId: string, data: UpdateFaqRequestDto): Promise<void>;
  deleteQa(id: number, nodeId: string): Promise<void>;
}
