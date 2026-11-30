// src/repositories/prisma/role.prisma.repository.ts
import type { Role } from "@prisma/client";
import type { CreateRoleRequestDto, UpdateRoleRequestDto } from "../../dtos/role.dto";
import type { IDbContext } from "../../types/db.context";
import type { IRoleRepository, RoleWithPages } from "../interface/role.repository.interface";

export class RolePrismaRepository implements IRoleRepository {
  constructor(private readonly ctx: IDbContext) {}

  public async findAndCount(params: {
    skip: number;
    take: number;
    nodeId: string;
    keyword?: string;
  }): Promise<[RoleWithPages[], number]> {
    const { skip, take, nodeId, keyword } = params;

    const where = {
      nodeId,
      ...(keyword && {
        name: {
          contains: keyword,
        },
      }),
    };

    return this.ctx.prisma.$transaction([
      this.ctx.prisma.role.findMany({
        skip,
        take,
        where,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          rolePages: {
            include: {
              page: {
                select: {
                  pageCode: true,
                },
              },
            },
          },
          _count: {
            select: {
              users: true,
            },
          },
        },
      }),
      this.ctx.prisma.role.count({
        where,
      }),
    ]);
  }

  public async findById(id: string): Promise<RoleWithPages | null> {
    return this.ctx.prisma.role.findUnique({
      where: { id },
      include: {
        rolePages: {
          include: {
            page: {
              select: {
                pageCode: true,
              },
            },
          },
        },
        _count: {
          select: {
            users: true,
          },
        },
      },
    });
  }

  public async findByNodeId(nodeId: string): Promise<Role[]> {
    return this.ctx.prisma.role.findMany({
      where: {
        nodeId,
      },
    });
  }

  public async findByName(name: string, nodeId: string): Promise<Role | null> {
    return this.ctx.prisma.role.findFirst({
      where: {
        name,
        nodeId,
      },
    });
  }

  public async create(data: CreateRoleRequestDto & { nodeId: string }): Promise<void> {
    await this.ctx.prisma.role.create({
      data: {
        name: data.name,
        description: data.description,
        nodeId: data.nodeId,
        isSuperAdmin: false,
      },
    });
  }

  public async update(id: string, data: UpdateRoleRequestDto): Promise<void> {
    await this.ctx.prisma.role.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
      },
    });
  }

  public async delete(id: string): Promise<void> {
    await this.ctx.prisma.role.delete({
      where: { id },
    });
  }

  // 更新角色的頁面權限
  public async updatePages(roleId: string, pages: { pageId: number }[]): Promise<void> {
    await this.ctx.prisma.$transaction(async (tx) => {
      // 清除原本的頁面權限
      await tx.rolePage.deleteMany({
        where: {
          roleId,
        },
      });

      // 建立本次設定的頁面權限；空陣列代表清空權限
      if (pages.length > 0) {
        await tx.rolePage.createMany({
          data: pages.map((page) => ({
            roleId,
            pageId: page.pageId,
          })),
        });
      }
    });
  }
}
