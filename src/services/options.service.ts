// src/services/options.service.ts
import { AppError } from "../errors/app.error";
import { ErrorCode } from "../errors/error.codes";
import type { IServiceContext } from "../types/service.context";

export class OptionsService {
  constructor(private readonly ctx: IServiceContext) {}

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
   * 取得角色選項
   */
  public async getRoleOptions() {
    const currentNodeId = this.getCurrentNodeId();
    const roles = await this.ctx.repos.options.findAllRoles(currentNodeId);

    return roles.map((role) => ({
      label: role.name,
      value: role.id,
    }));
  }

  /**
   * 取得組織節點選項
   */
  public async getNodeOptions() {
    const currentUser = this.ctx.currentUser;

    if (!currentUser) {
      throw new AppError(ErrorCode.UNAUTH, "使用者未登入");
    }

    // 所有營運角色都可以取得切換組織的選項
    if (currentUser.nodeType !== "OPERATOR") {
      throw new AppError(ErrorCode.PERMISSION);
    }

    const nodes = await this.ctx.repos.options.findAllNodes();

    return nodes.map((node) => ({
      label: node.name,
      value: node.id,
      code: node.code,
      type: node.type,
      pageCodes: node.nodePages.map((nodePage) => nodePage.page.pageCode),
    }));
  }

  /**
   * 取得問答分類選項
   */
  public async getFaqCategoryOptions() {
    const currentNodeId = this.getCurrentNodeId();
    const categories = await this.ctx.repos.options.findAllFaqCategories(currentNodeId);

    return categories.map((category) => ({
      label: category.title,
      value: category.id,
    }));
  }

  /**
   * 取得商品分類選項
   */
  public async getProductCategoryOptions() {
    const categories = await this.ctx.repos.options.findAllProductCategories();

    return categories.map((category) => ({
      label: category.name,
      value: category.id,
    }));
  }

  /**
   * 取得商品標籤選項
   */
  public async getProductTagOptions() {
    const tags = await this.ctx.repos.options.findAllProductTags();

    return tags.map((tag) => ({
      label: tag.name,
      value: tag.id,
    }));
  }
}
