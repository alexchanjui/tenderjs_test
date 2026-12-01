import type { Role, RolePage, User } from "@prisma/client";
import type {
  CreateUserRequestDto,
  UpdatePersonalProfileRequestDto,
  UpdateUserRequestDto,
} from "../../dtos/user.dto";

/**
 * 包含角色、頁面權限與所屬節點的使用者資料
 */
export type UserWithRole = User & {
  role:
    | (Role & {
        rolePages: (RolePage & {
          page: {
            pageCode: number;
            isActive: boolean;
          };
        })[];
      })
    | null;

  node: {
    id: string;
    code: string;
    name: string;
    type: string;
    isActive: boolean;
  };
};

export interface IUserRepository {
  findAndCount(params: {
    skip: number;
    take: number;
    keyword?: string;
    nodeId: string;
  }): Promise<[UserWithRole[], number]>;
  findById(id: string): Promise<UserWithRole | null>;
  findByEmail(email: string): Promise<UserWithRole | null>;
  findByAccount(account: string): Promise<UserWithRole | null>;
  create(data: CreateUserRequestDto & { nodeId: string }): Promise<void>;
  update(id: string, data: UpdateUserRequestDto): Promise<void>;
  delete(id: string): Promise<void>;
  updatePersonalProfile(id: string, data: UpdatePersonalProfileRequestDto): Promise<void>;
  updatePersonalPassword(id: string, password: string): Promise<void>;
}
