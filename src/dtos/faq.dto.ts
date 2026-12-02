// src/dtos/faq.dto.ts
import { Expose, Type } from "class-transformer";
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from "class-validator";

/**
 * 新增問答分類 Request DTO
 */
export class CreateFaqCategoryRequestDto {
  @IsString({ message: "分類標題必須為字串" })
  @IsNotEmpty({ message: "分類標題不得為空" })
  title!: string;

  @IsOptional()
  @IsBoolean({ message: "啟用狀態必須為布林值" })
  isActive?: boolean;
}

/**
 * 更新問答分類 Request DTO
 */
export class UpdateFaqCategoryRequestDto {
  @IsOptional()
  @IsString({ message: "分類標題必須為字串" })
  @IsNotEmpty({ message: "分類標題不得為空" })
  title?: string;

  @IsOptional()
  @IsInt({ message: "分類排序必須為整數" })
  sortOrder?: number;

  @IsOptional()
  @IsBoolean({ message: "啟用狀態必須為布林值" })
  isActive?: boolean;
}

/**
 * 問答分類 Response DTO
 */
export class FaqCategoryResponseDto {
  @Expose()
  id!: number;

  @Expose()
  title!: string;

  @Expose()
  sortOrder!: number;

  @Expose()
  isActive!: boolean;
}

/**
 * 取得問答列表 Request DTO
 */
export class GetFaqsRequestDto {
  @Type(() => Number)
  @IsInt({ message: "分類 ID 必須為整數" })
  categoryId!: number;
}

/**
 * 新增問答 Request DTO
 */
export class CreateFaqRequestDto {
  @IsInt({ message: "分類 ID 必須為整數" })
  categoryId!: number;

  @IsString({ message: "問答標題必須為字串" })
  @IsNotEmpty({ message: "問答標題不得為空" })
  title!: string;

  @IsString({ message: "問答內容必須為字串" })
  @IsNotEmpty({ message: "問答內容不得為空" })
  content!: string;

  @IsOptional()
  @IsInt({ message: "問答排序必須為整數" })
  sortOrder?: number;

  @IsOptional()
  @IsBoolean({ message: "啟用狀態必須為布林值" })
  isActive?: boolean;
}

/**
 * 更新問答 Request DTO
 */
export class UpdateFaqRequestDto {
  @IsOptional()
  @IsInt({ message: "分類 ID 必須為整數" })
  categoryId?: number;

  @IsOptional()
  @IsString({ message: "問答標題必須為字串" })
  @IsNotEmpty({ message: "問答標題不得為空" })
  title?: string;

  @IsOptional()
  @IsString({ message: "問答內容必須為字串" })
  @IsNotEmpty({ message: "問答內容不得為空" })
  content?: string;

  @IsOptional()
  @IsInt({ message: "問答排序必須為整數" })
  sortOrder?: number;

  @IsOptional()
  @IsBoolean({ message: "啟用狀態必須為布林值" })
  isActive?: boolean;
}

/**
 * 問答 Response DTO
 */
export class FaqResponseDto {
  @Expose()
  id!: number;

  @Expose()
  categoryId!: number;

  @Expose()
  title!: string;

  @Expose()
  content!: string;

  @Expose()
  sortOrder!: number;

  @Expose()
  isActive!: boolean;
}
