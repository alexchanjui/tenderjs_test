// src/repositories/prisma/permission.prisma.repository.ts
import type { Permission } from "@prisma/client";
import type {
  CreatePermissionRequestDto,
  UpdatePermissionRequestDto,
} from "../../dtos/permission.dto";
import type { IDbContext } from "../../types/db.context";
import type { IPermissionRepository } from "../interface/permission.repository.interface";

export class PermissionPrismaRepository implements IPermissionRepository {
  constructor(private readonly ctx: IDbContext) {}

  public async findAll(): Promise<Permission[]> {
    return this.ctx.prisma.permission.findMany({
      where: {
        isActive: true,
        pageId: {
          not: null,
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  public async findById(id: number): Promise<Permission | null> {
    return this.ctx.prisma.permission.findUnique({
      where: { id },
    });
  }

  public async findByName(name: string): Promise<Permission | null> {
    return this.ctx.prisma.permission.findUnique({
      where: { name },
    });
  }

  public async findByPageId(pageId: number): Promise<Permission[]> {
    return this.ctx.prisma.permission.findMany({
      where: {
        pageId,
        isActive: true,
      },
    });
  }

  public async create(data: CreatePermissionRequestDto): Promise<void> {
    await this.ctx.prisma.permission.create({
      data: {
        pageId: data.pageId,
        name: data.name,
        apiPath: data.apiPath,
        actionType: data.actionType,
        isRequired: data.isRequired,
        description: data.description,
      },
    });
  }

  public async update(id: number, data: UpdatePermissionRequestDto): Promise<void> {
    await this.ctx.prisma.permission.update({
      where: { id },
      data: {
        pageId: data.pageId,
        name: data.name,
        apiPath: data.apiPath,
        actionType: data.actionType,
        isActive: data.isActive,
        isRequired: data.isRequired,
        description: data.description,
      },
    });
  }

  public async delete(id: number): Promise<void> {
    await this.ctx.prisma.permission.delete({
      where: { id },
    });
  }
}
