// src/repositories/interface/permission.repository.interface.ts
import type { Permission } from "@prisma/client";
import type {
  CreatePermissionRequestDto,
  UpdatePermissionRequestDto,
} from "../../dtos/permission.dto";

export interface IPermissionRepository {
  findAll(): Promise<Permission[]>;
  findById(id: number): Promise<Permission | null>;
  findByName(name: string): Promise<Permission | null>;
  findByPageId(pageId: number): Promise<Permission[]>;
  create(data: CreatePermissionRequestDto): Promise<void>;
  update(id: number, data: UpdatePermissionRequestDto): Promise<void>;
  delete(id: number): Promise<void>;
}
