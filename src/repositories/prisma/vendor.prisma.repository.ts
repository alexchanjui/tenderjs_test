// src/repositories/prisma/vendor.prisma.repository.ts
import bcrypt from "bcrypt";
import type { Node } from "@prisma/client";
import type { CreateVendorRequestDto, UpdateVendorRequestDto } from "../../dtos/vendor.dto";
import type { IDbContext } from "../../types/db.context";
import type { IVendorRepository, VendorWithPages } from "../interface/vendor.repository.interface";

export class VendorPrismaRepository implements IVendorRepository {
  constructor(private readonly ctx: IDbContext) {}

  public async findAndCount(params: {
    skip: number;
    take: number;
    keyword?: string;
  }): Promise<[VendorWithPages[], number]> {
    const { skip, take, keyword } = params;

    const where = {
      ...(keyword && {
        OR: [{ name: { contains: keyword } }, { code: { contains: keyword } }],
      }),
    };

    return this.ctx.prisma.$transaction([
      this.ctx.prisma.node.findMany({
        skip,
        take,
        where,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          nodePages: {
            include: {
              page: {
                select: {
                  pageCode: true,
                },
              },
            },
          },
        },
      }),
      this.ctx.prisma.node.count({
        where,
      }),
    ]);
  }

  public async findById(id: string): Promise<VendorWithPages | null> {
    return this.ctx.prisma.node.findUnique({
      where: { id },
      include: {
        nodePages: {
          include: {
            page: {
              select: {
                pageCode: true,
              },
            },
          },
        },
      },
    });
  }

  public async findByCode(code: string): Promise<Node | null> {
    return this.ctx.prisma.node.findUnique({
      where: { code },
    });
  }

  public async createWithAdmin(data: CreateVendorRequestDto): Promise<void> {
    const hashedPassword = await bcrypt.hash(data.admin.password, 10);

    await this.ctx.prisma.$transaction(async (tx) => {
      const vendor = await tx.node.create({
        data: {
          code: data.code,
          name: data.name,
          description: data.description,
          type: "VENDOR",
        },
      });

      await tx.vendorProfile.create({
        data: {
          nodeId: vendor.id,
          brandName: vendor.name,
        },
      });

      const role = await tx.role.create({
        data: {
          name: "業者最高管理員",
          nodeId: vendor.id,
          isSuperAdmin: true,
        },
      });

      await tx.user.create({
        data: {
          account: data.admin.account,
          username: data.admin.username,
          email: data.admin.email,
          password: hashedPassword,
          nodeId: vendor.id,
          roleId: role.id,
        },
      });
    });
  }

  public async update(id: string, data: UpdateVendorRequestDto): Promise<void> {
    await this.ctx.prisma.node.update({
      where: {
        id,
        type: "VENDOR",
      },
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
      },
    });
  }

  public async delete(id: string): Promise<void> {
    await this.ctx.prisma.node.delete({
      where: {
        id,
        type: "VENDOR",
      },
    });
  }

  /**
   * 更新組織授權，並同步角色頁面權限
   */
  public async updatePages(nodeId: string, pages: { pageId: number }[]): Promise<void> {
    await this.ctx.prisma.$transaction(async (tx) => {
      const pageIds = pages.map((page) => page.pageId);

      // 更新組織可使用的頁面；空陣列代表清空
      await tx.nodePage.deleteMany({
        where: { nodeId },
      });

      if (pages.length > 0) {
        await tx.nodePage.createMany({
          data: pages.map((page) => ({
            nodeId,
            pageId: page.pageId,
          })),
        });
      }

      // 依標記取得最高管理員，不再判斷角色名稱
      const adminRole = await tx.role.findFirst({
        where: {
          nodeId,
          isSuperAdmin: true,
        },
      });

      if (adminRole) {
        // 最高管理員取得與組織完全相同的頁面權限
        await tx.rolePage.deleteMany({
          where: {
            roleId: adminRole.id,
          },
        });

        if (pages.length > 0) {
          await tx.rolePage.createMany({
            data: pages.map((page) => ({
              roleId: adminRole.id,
              pageId: page.pageId,
            })),
          });
        }
      }

      // 清除組織內所有角色超出授權範圍的頁面
      // 最高管理員剛完成同步，因此不會被額外移除權限
      await tx.rolePage.deleteMany({
        where: {
          role: {
            nodeId,
          },
          ...(pageIds.length > 0 && {
            pageId: {
              notIn: pageIds,
            },
          }),
        },
      });
    });
  }
}
