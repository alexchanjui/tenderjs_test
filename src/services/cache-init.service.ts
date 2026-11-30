// src/services/cache-init.service.ts
import { invalidateAllNodePages } from "../caches/nodePage.cache";
import { reloadRules } from "../caches/permission.cache";
import { invalidateAllRolePages } from "../caches/rolePage.cache";
import prismaInstance from "../utils/prisma";

class CacheInitService {
  /**
   * 啟動時載入最新 API 規則，並清除舊的組織與角色權限快取
   */
  public async initialize(): Promise<void> {
    await this.refreshAllPermissions();
  }

  /**
   * 重新載入 API 權限規則
   */
  public async reloadPermissionRules(): Promise<void> {
    const permissions = await prismaInstance.client.permission.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        id: "asc",
      },
    });

    reloadRules(permissions);
  }

  /**
   * 重新載入 API 規則，並清除所有組織與角色的頁面權限快取
   */
  public async refreshAllPermissions(): Promise<void> {
    await this.reloadPermissionRules();

    await Promise.all([invalidateAllNodePages(), invalidateAllRolePages()]);
  }
}

export default new CacheInitService();
