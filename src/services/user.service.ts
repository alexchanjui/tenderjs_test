// src/services/user.service.ts
import bcrypt from "bcrypt";
import { plainToInstance } from "class-transformer";
import type { PaginationRequestDto, PaginationResponseDto } from "../dtos/pagination.dto";
import {
  UserResponseDto,
  type CreateUserRequestDto,
  type UpdateUserRequestDto,
  type UpdatePersonalProfileRequestDto,
  type UpdatePersonalPasswordRequestDto,
} from "../dtos/user.dto";
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";
import { invalidateUserSessions } from "../caches/session.cache";

export class UserService {
  constructor(private readonly ctx: IServiceContext) {}

  /**
   * 取得目前登入使用者
   */
  private getCurrentUser() {
    const currentUser = this.ctx.currentUser;

    if (!currentUser) {
      throw new AppError(ErrorCode.UNAUTH, "使用者未登入");
    }

    return currentUser;
  }

  /**
   * 取得目前操作的節點 ID
   */
  private getCurrentNodeId(): string {
    const currentNodeId = this.ctx.currentNodeId;

    if (!currentNodeId) {
      throw new AppError(ErrorCode.UNAUTH, "使用者未登入");
    }

    return currentNodeId;
  }

  /**
   * 取得使用者列表（分頁）
   */
  public async getUsers(
    dto: PaginationRequestDto,
  ): Promise<PaginationResponseDto<UserResponseDto>> {
    const { page, limit, keyword } = dto;
    const skip = (page - 1) * limit;
    const currentNodeId = this.getCurrentNodeId();

    const [users, total] = await this.ctx.repos.user.findAndCount({
      skip,
      take: limit,
      keyword,
      nodeId: currentNodeId,
    });

    return {
      data: plainToInstance(UserResponseDto, users, {
        excludeExtraneousValues: true,
      }),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * 建立使用者
   */
  public async createUser(data: CreateUserRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();

    const account = await this.ctx.repos.user.findByAccount(data.account);

    if (account) {
      throw new AppError(ErrorCode.DUPLICATE, "帳號已存在");
    }

    const email = await this.ctx.repos.user.findByEmail(data.email);

    if (email) {
      throw new AppError(ErrorCode.DUPLICATE, "Email 已存在");
    }

    // 指定角色必須存在，且屬於目前操作的節點
    if (data.roleId) {
      const role = await this.ctx.repos.role.findById(data.roleId);

      if (!role) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "角色不存在");
      }

      if (role.nodeId !== currentNodeId) {
        throw new AppError(ErrorCode.REQUEST_DATA, "使用者與角色必須屬於相同節點");
      }
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await this.ctx.repos.user.create({
      account: data.account,
      username: data.username,
      email: data.email,
      password: hashedPassword,
      roleId: data.roleId,
      nodeId: currentNodeId,
    });
  }

  /**
   * 更新使用者
   */
  public async updateUser(id: string, data: UpdateUserRequestDto): Promise<void> {
    const currentNodeId = this.getCurrentNodeId();
    const user = await this.ctx.repos.user.findById(id);

    if (!user) {
      throw new AppError(ErrorCode.ACCOUNT_NOT_EXIST);
    }

    // 只能修改目前操作節點的使用者
    if (user.nodeId !== currentNodeId) {
      throw new AppError(ErrorCode.FAIL, "不可修改其他組織的使用者");
    }

    if (user.role?.isSuperAdmin) {
      throw new AppError(ErrorCode.FAIL, "最高管理員帳號不可修改");
    }

    // 帳號有變更時，檢查是否與其他使用者重複
    if (data.account !== undefined && data.account !== user.account) {
      const account = await this.ctx.repos.user.findByAccount(data.account);

      if (account && account.id !== user.id) {
        throw new AppError(ErrorCode.DUPLICATE, "帳號已存在");
      }
    }

    // Email 有變更時，檢查是否與其他使用者重複
    if (data.email !== undefined && data.email !== user.email) {
      const email = await this.ctx.repos.user.findByEmail(data.email);

      if (email && email.id !== user.id) {
        throw new AppError(ErrorCode.DUPLICATE, "Email 已存在");
      }
    }

    if (data.roleId) {
      const role = await this.ctx.repos.role.findById(data.roleId);

      if (!role) {
        throw new AppError(ErrorCode.DATA_NOT_FOUND, "角色不存在");
      }

      if (role.nodeId !== currentNodeId) {
        throw new AppError(ErrorCode.REQUEST_DATA, "使用者與角色必須屬於相同節點");
      }
    }

    await this.ctx.repos.user.update(id, data);

    // 停用帳號或更換角色後，撤銷使用者的所有登入
    if (data.isActive === false || (data.roleId !== undefined && data.roleId !== user.roleId)) {
      await invalidateUserSessions(id);
    }
  }

  /**
   * 刪除使用者
   */
  public async deleteUser(id: string): Promise<void> {
    const currentUser = this.getCurrentUser();
    const currentNodeId = this.getCurrentNodeId();

    if (id.toLowerCase() === currentUser.id.toLowerCase()) {
      throw new AppError(ErrorCode.REQUEST_DATA, "無法刪除自己");
    }

    const user = await this.ctx.repos.user.findById(id);

    if (!user) {
      throw new AppError(ErrorCode.ACCOUNT_NOT_EXIST);
    }

    // 只能刪除目前操作節點的使用者
    if (user.nodeId !== currentNodeId) {
      throw new AppError(ErrorCode.FAIL, "不可刪除其他組織的使用者");
    }

    if (user.role?.isSuperAdmin) {
      throw new AppError(ErrorCode.FAIL, "最高管理員帳號不可刪除");
    }

    await this.ctx.repos.user.delete(id);

    // 刪除使用者後，撤銷使用者的所有登入
    await invalidateUserSessions(id);
  }

  /**
   * 取得個人資料
   */
  public async getMyProfile(): Promise<UserResponseDto> {
    const currentUser = this.getCurrentUser();
    const user = await this.ctx.repos.user.findById(currentUser.id);

    if (!user) {
      throw new AppError(ErrorCode.ACCOUNT_NOT_EXIST);
    }

    const pageCodes =
      user.role?.rolePages
        .filter((rolePage) => rolePage.page.isActive)
        .map((rolePage) => rolePage.page.pageCode) ?? [];

    return plainToInstance(
      UserResponseDto,
      { ...user, pageCodes },
      { excludeExtraneousValues: true },
    );
  }

  /**
   * 更新個人資料
   */
  public async updatePersonalProfile(data: UpdatePersonalProfileRequestDto): Promise<void> {
    const currentUser = this.getCurrentUser();

    // 排除自己的資料，確認 Email 沒有被其他使用者使用
    const existingEmail = await this.ctx.repos.user.findByEmail(data.email);

    if (existingEmail && existingEmail.id.toLowerCase() !== currentUser.id.toLowerCase()) {
      throw new AppError(ErrorCode.DUPLICATE, "Email 已存在");
    }

    await this.ctx.repos.user.updatePersonalProfile(currentUser.id, data);
  }

  /**
   * 更新個人密碼
   */
  public async updatePersonalPassword(data: UpdatePersonalPasswordRequestDto): Promise<void> {
    const currentUser = this.getCurrentUser();
    const user = await this.ctx.repos.user.findById(currentUser.id);

    if (!user) {
      throw new AppError(ErrorCode.ACCOUNT_NOT_EXIST);
    }

    const isPasswordValid = await bcrypt.compare(data.oldPassword, user.password);

    if (!isPasswordValid) {
      throw new AppError(ErrorCode.PASSWORD_ERROR, "舊密碼錯誤");
    }

    // 舊密碼已驗證成功，直接比較新舊輸入即可
    if (data.newPassword === data.oldPassword) {
      throw new AppError(ErrorCode.PASSWORD_ERROR, "新密碼不可與目前密碼相同");
    }

    const hashedPassword = await bcrypt.hash(data.newPassword, 10);

    await this.ctx.repos.user.updatePersonalPassword(currentUser.id, hashedPassword);

    // 更新個人密碼後，撤銷使用者的所有登入
    await invalidateUserSessions(currentUser.id);
  }
}
