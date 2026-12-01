// src/repositories/interface/vendor.repository.interface.ts
import type { Node, NodePage } from "@prisma/client";
import type { CreateVendorRequestDto, UpdateVendorRequestDto } from "../../dtos/vendor.dto";

/**
 * 包含頁面權限的組織資料
 */
export type VendorWithPages = Node & {
  nodePages: (NodePage & {
    page: {
      pageCode: number;
    };
  })[];
};

export interface IVendorRepository {
  findAndCount(params: {
    skip: number;
    take: number;
    keyword?: string;
  }): Promise<[VendorWithPages[], number]>;
  findById(id: string): Promise<VendorWithPages | null>;
  findByCode(code: string): Promise<Node | null>;
  createWithAdmin(data: CreateVendorRequestDto): Promise<void>;
  update(id: string, data: UpdateVendorRequestDto): Promise<void>;
  delete(id: string): Promise<void>;
  updatePages(nodeId: string, pages: { pageId: number }[]): Promise<void>;
}
