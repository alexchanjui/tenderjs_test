import type {
  CreateUserRequestDto,
  UpdatePersonalProfileRequestDto,
  UpdateUserRequestDto,
} from "../../dtos/user.dto";
import type { IDbContext } from "../../types/db.context";
import type { IUserRepository, UserWithRole } from "../interface/user.repository.interface";

export class UserPrismaRepository implements IUserRepository {
  constructor(private readonly ctx: IDbContext) {}

  public async findAndCount(params: {
    skip: number;
    take: number;
    keyword?: string;
    nodeId: string;
  }): Promise<[UserWithRole[], number]> {
    const { skip, take, nodeId, keyword } = params;

    const where = {
      nodeId,
      ...(keyword && {
        OR: [
          {
            account: {
              contains: keyword,
            },
          },
          {
            username: {
              contains: keyword,
            },
          },
        ],
      }),
    };

    return this.ctx.prisma.$transaction([
      this.ctx.prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          role: {
            include: {
              rolePages: {
                include: {
                  page: {
                    select: {
                      pageCode: true,
                      isActive: true,
                    },
                  },
                },
              },
            },
          },
          node: {
            select: {
              id: true,
              code: true,
              name: true,
              type: true,
              isActive: true,
            },
          },
        },
      }),
      this.ctx.prisma.user.count({
        where,
      }),
    ]);
  }

  public async findById(id: string): Promise<UserWithRole | null> {
    return this.ctx.prisma.user.findUnique({
      where: { id },
      include: {
        role: {
          include: {
            rolePages: {
              include: {
                page: {
                  select: {
                    pageCode: true,
                    isActive: true,
                  },
                },
              },
            },
          },
        },
        node: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
    });
  }

  public async findByEmail(email: string): Promise<UserWithRole | null> {
    return this.ctx.prisma.user.findUnique({
      where: { email },
      include: {
        role: {
          include: {
            rolePages: {
              include: {
                page: {
                  select: {
                    pageCode: true,
                    isActive: true,
                  },
                },
              },
            },
          },
        },
        node: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
    });
  }

  /**
   * 根據帳號取得使用者
   */
  public async findByAccount(account: string): Promise<UserWithRole | null> {
    return this.ctx.prisma.user.findUnique({
      where: { account },
      include: {
        role: {
          include: {
            rolePages: {
              include: {
                page: {
                  select: {
                    pageCode: true,
                    isActive: true,
                  },
                },
              },
            },
          },
        },
        node: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            isActive: true,
          },
        },
      },
    });
  }

  /**
   * 建立使用者，密碼由 Service 雜湊後傳入
   */
  public async create(data: CreateUserRequestDto & { nodeId: string }): Promise<void> {
    await this.ctx.prisma.user.create({
      data: {
        account: data.account,
        username: data.username,
        email: data.email,
        password: data.password,
        roleId: data.roleId,
        nodeId: data.nodeId,
      },
    });
  }

  /**
   * 更新使用者
   */
  public async update(id: string, data: UpdateUserRequestDto): Promise<void> {
    await this.ctx.prisma.user.update({
      where: { id },
      data: {
        account: data.account,
        username: data.username,
        email: data.email,
        roleId: data.roleId,
        isActive: data.isActive,
      },
    });
  }

  /**
   * 刪除使用者
   */
  public async delete(id: string): Promise<void> {
    await this.ctx.prisma.user.delete({
      where: { id },
    });
  }

  /**
   * 更新個人資料
   */
  public async updatePersonalProfile(
    id: string,
    data: UpdatePersonalProfileRequestDto,
  ): Promise<void> {
    await this.ctx.prisma.user.update({
      where: { id },
      data: {
        username: data.username,
        email: data.email,
      },
    });
  }

  /**
   * 更新個人密碼
   */
  public async updatePersonalPassword(id: string, password: string): Promise<void> {
    await this.ctx.prisma.user.update({
      where: { id },
      data: {
        password,
      },
    });
  }
}
