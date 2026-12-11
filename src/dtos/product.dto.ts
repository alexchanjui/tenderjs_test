// src/dtos/product.dto.ts
import { Expose, Type } from "class-transformer";
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
  IsBoolean,
  IsNumber,
  Max,
  IsISO8601,
  ArrayMinSize,
  ArrayMaxSize,
} from "class-validator";

// 商品相關 DTO

/**
 * 商品圖片 Request DTO
 */
export class ProductImageRequestDto {
  @IsString({ message: "圖片路徑必須為字串" })
  @IsNotEmpty({ message: "圖片路徑不得為空" })
  imageUrl!: string;

  @IsOptional()
  @IsInt({ message: "圖片排序必須為整數" })
  @Min(1, { message: "圖片排序最小值為 1" })
  sortOrder?: number;
}

/**
 * 建立商品 Request DTO
 */
export class CreateProductRequestDto {
  @IsIn(["DAY_TOUR", "MULTI_DAY_TOUR", "EXPERIENCE", "ATTRACTION_TICKET"], {
    message: "商品類型不正確",
  })
  type!: string;

  @IsString({ message: "商品名稱必須為字串" })
  @Length(2, 100, { message: "商品名稱長度需介於 2~100 字元" })
  name!: string;

  @IsOptional()
  @IsInt({ message: "商品分類 ID 必須為整數" })
  @Min(1, { message: "商品分類 ID 最小值為 1" })
  categoryId?: number | null;

  @IsOptional()
  @IsString({ message: "縣市必須為字串" })
  @Length(0, 20, { message: "縣市長度不可超過 20 字元" })
  city?: string | null;

  @IsOptional()
  @IsString({ message: "地址必須為字串" })
  @Length(0, 300, { message: "地址長度不可超過 300 字元" })
  address?: string | null;

  @IsOptional()
  @IsString({ message: "封面圖片路徑必須為字串" })
  coverImage?: string | null;

  @IsOptional()
  @IsString({ message: "商品內容必須為字串" })
  content?: string | null;

  @IsOptional()
  @IsArray({ message: "商品圖片必須為陣列" })
  @ValidateNested({ each: true })
  @Type(() => ProductImageRequestDto)
  images?: ProductImageRequestDto[];

  @IsOptional()
  @IsArray({ message: "商品標籤 ID 必須為陣列" })
  @ArrayUnique({ message: "商品標籤不可重複" })
  @IsInt({ each: true, message: "商品標籤 ID 必須為整數" })
  @Min(1, { each: true, message: "商品標籤 ID 最小值為 1" })
  tagIds?: number[];
}

/**
 * 更新商品 Request DTO
 */
export class UpdateProductRequestDto {
  @IsOptional()
  @IsIn(["DAY_TOUR", "MULTI_DAY_TOUR", "EXPERIENCE", "ATTRACTION_TICKET"], {
    message: "商品類型不正確",
  })
  type?: string;

  @IsOptional()
  @IsString({ message: "商品名稱必須為字串" })
  @Length(2, 100, { message: "商品名稱長度需介於 2~100 字元" })
  name?: string;

  @IsOptional()
  @IsInt({ message: "商品分類 ID 必須為整數" })
  @Min(1, { message: "商品分類 ID 最小值為 1" })
  categoryId?: number | null;

  @IsOptional()
  @IsString({ message: "縣市必須為字串" })
  @Length(0, 20, { message: "縣市長度不可超過 20 字元" })
  city?: string | null;

  @IsOptional()
  @IsString({ message: "地址必須為字串" })
  @Length(0, 300, { message: "地址長度不可超過 300 字元" })
  address?: string | null;

  @IsOptional()
  @IsString({ message: "封面圖片路徑必須為字串" })
  coverImage?: string | null;

  @IsOptional()
  @IsString({ message: "商品內容必須為字串" })
  content?: string | null;

  @IsOptional()
  @IsArray({ message: "商品圖片必須為陣列" })
  @ValidateNested({ each: true })
  @Type(() => ProductImageRequestDto)
  images?: ProductImageRequestDto[];

  @IsOptional()
  @IsArray({ message: "商品標籤 ID 必須為陣列" })
  @ArrayUnique({ message: "商品標籤不可重複" })
  @IsInt({ each: true, message: "商品標籤 ID 必須為整數" })
  @Min(1, { each: true, message: "商品標籤 ID 最小值為 1" })
  tagIds?: number[];

  @IsOptional()
  @IsBoolean({ message: "上架狀態必須為布林值" })
  isPublished?: boolean;

  @IsOptional()
  @IsISO8601({ strict: true }, { message: "上架時間必須為有效的 ISO 8601 日期時間" })
  publishAt?: string | null;
}

/**
 * 商品圖片 Response DTO
 */
export class ProductImageResponseDto {
  @Expose()
  id!: number;

  @Expose()
  imageUrl!: string;

  @Expose()
  sortOrder!: number;
}

/**
 * 商品分類 Response DTO
 */
export class ProductCategoryInfoResponseDto {
  @Expose()
  id!: number;

  @Expose()
  name!: string;
}

/**
 * 商品標籤 Response DTO
 */
export class ProductTagInfoResponseDto {
  @Expose()
  id!: number;

  @Expose()
  name!: string;
}

/**
 * 商品列表 Response DTO
 */
export class ProductListResponseDto {
  @Expose()
  id!: string;

  @Expose()
  nodeId!: string;

  @Expose()
  type!: string;

  @Expose()
  name!: string;

  @Expose()
  categoryId!: number | null;

  @Expose()
  @Type(() => ProductCategoryInfoResponseDto)
  category!: ProductCategoryInfoResponseDto | null;

  @Expose()
  city!: string | null;

  @Expose()
  coverImage!: string | null;

  @Expose()
  isPublished!: boolean;

  @Expose()
  publishAt!: Date | null;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;
}

/**
 * 商品詳細資料 Response DTO
 */
export class ProductResponseDto extends ProductListResponseDto {
  @Expose()
  address!: string | null;

  @Expose()
  content!: string | null;

  @Expose()
  @Type(() => ProductImageResponseDto)
  images!: ProductImageResponseDto[];

  @Expose()
  @Type(() => ProductTagInfoResponseDto)
  tags!: ProductTagInfoResponseDto[];
}

// 商品方案相關 DTO
/**
 * 建立商品方案 Request DTO
 */
export class CreateProductPlanRequestDto {
  @IsString({ message: "方案名稱必須為字串" })
  @Length(2, 100, { message: "方案名稱長度需介於 2~100 字元" })
  name!: string;

  @IsOptional()
  @IsString({ message: "方案說明必須為字串" })
  description?: string | null;

  @IsOptional()
  @IsBoolean({ message: "啟用狀態必須為布林值" })
  isActive?: boolean;
}

/**
 * 更新商品方案 Request DTO
 */
export class UpdateProductPlanRequestDto {
  @IsOptional()
  @IsString({ message: "方案名稱必須為字串" })
  @Length(2, 100, { message: "方案名稱長度需介於 2~100 字元" })
  name?: string;

  @IsOptional()
  @IsString({ message: "方案說明必須為字串" })
  description?: string | null;

  @IsOptional()
  @IsBoolean({ message: "啟用狀態必須為布林值" })
  isActive?: boolean;
}

/**
 * 商品方案 Response DTO
 */
export class ProductPlanResponseDto {
  @Expose()
  id!: string;

  @Expose()
  productId!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string | null;

  @Expose()
  isActive!: boolean;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;
}

/**
 * 建立商品票種 Request DTO
 */
export class CreateProductTicketTypeRequestDto {
  @IsString({ message: "票種名稱必須為字串" })
  @Length(1, 20, { message: "票種名稱長度需介於 1~20 字元" })
  name!: string;

  @IsOptional()
  @IsString({ message: "票種說明必須為字串" })
  @Length(0, 300, { message: "票種說明最多 300 字元" })
  description?: string | null;

  @IsNumber({ maxDecimalPlaces: 2 }, { message: "票種價格必須為數字，最多兩位小數" })
  @Min(0, { message: "票種價格不可小於 0" })
  @Max(100000, { message: "票種價格不可超過 100,000 元" })
  price!: number;
}

/**
 * 更新商品票種 Request DTO
 */
export class UpdateProductTicketTypeRequestDto {
  @IsOptional()
  @IsString({ message: "票種名稱必須為字串" })
  @Length(1, 20, { message: "票種名稱長度需介於 1~20 字元" })
  name?: string;

  @IsOptional()
  @IsString({ message: "票種說明必須為字串" })
  @Length(0, 300, { message: "票種說明最多 300 字元" })
  description?: string | null;
}

/**
 * 商品票種 Response DTO
 */
export class ProductTicketTypeResponseDto {
  @Expose()
  id!: number;

  @Expose()
  planId!: string;

  @Expose()
  name!: string;

  @Expose()
  description!: string | null;

  @Expose()
  price!: string;

  @Expose()
  createdAt!: Date;
}

/**
 * 商品梯次項目 DTO
 */
export class ProductSessionItemDto {
  @IsISO8601({ strict: true }, { message: "開始時間必須為有效的 ISO 8601 日期時間" })
  startAt!: string;

  @IsISO8601({ strict: true }, { message: "結束時間必須為有效的 ISO 8601 日期時間" })
  endAt!: string;

  @IsInt({ message: "總名額必須為整數" })
  @Min(1, { message: "總名額至少為 1" })
  capacity!: number;
}

/**
 * 建立商品梯次 Request DTO
 */
export class CreateProductSessionsRequestDto {
  @IsArray({ message: "梯次必須為陣列" })
  @ArrayMinSize(1, { message: "至少需要一個梯次" })
  @ArrayMaxSize(100, { message: "單次最多建立 100 個梯次" })
  @ValidateNested({ each: true })
  @Type(() => ProductSessionItemDto)
  sessions!: ProductSessionItemDto[];
}

/**
 * 更新商品梯次 Request DTO
 */
export class UpdateProductSessionRequestDto {
  @IsOptional()
  @IsISO8601({ strict: true }, { message: "開始時間必須為有效的 ISO 8601 日期時間" })
  startAt?: string;

  @IsOptional()
  @IsISO8601({ strict: true }, { message: "結束時間必須為有效的 ISO 8601 日期時間" })
  endAt?: string;

  @IsOptional()
  @IsInt({ message: "總名額必須為整數" })
  @Min(1, { message: "總名額至少為 1" })
  capacity?: number;
}

/**
 * 商品梯次 Response DTO
 */
export class ProductSessionResponseDto {
  @Expose()
  id!: string;

  @Expose()
  planId!: string;

  @Expose()
  startAt!: Date;

  @Expose()
  endAt!: Date;

  @Expose()
  capacity!: number;

  /**
   * 停止預訂時間：開始前 24 小時
   */
  @Expose()
  bookingDeadline!: Date;

  @Expose()
  createdAt!: Date;

  @Expose()
  updatedAt!: Date;
}
