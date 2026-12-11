// src/container.ts
import loggerInstance from "./utils/logger";
import prismaInstance from "./utils/prisma";
import redisInstance from "./utils/redis";
import { requestContextStorage } from "./utils/request-context";

// Repositories
import { UserPrismaRepository } from "./repositories/prisma/user.prisma.repository";
import { RolePrismaRepository } from "./repositories/prisma/role.prisma.repository";
import { PermissionPrismaRepository } from "./repositories/prisma/permission.prisma.repository";
import { PagePrismaRepository } from "./repositories/prisma/page.prisma.repository";
import { VendorPrismaRepository } from "./repositories/prisma/vendor.prisma.repository";
import { VendorProfilePrismaRepository } from "./repositories/prisma/vendor-profile.prisma.repository";
import { OptionsPrismaRepository } from "./repositories/prisma/options.prisma.repository";
import { FaqPrismaRepository } from "./repositories/prisma/faq.prisma.repository";
import { ProductCategoryPrismaRepository } from "./repositories/prisma/product-category.prisma.repository";
import { ProductTagPrismaRepository } from "./repositories/prisma/product-tag.prisma.repository";
import { ProductPrismaRepository } from "./repositories/prisma/product.prisma.repository";

// Services
import { HealthService } from "./services/health.service";
import { UserService } from "./services/user.service";
import { AuthService } from "./services/auth.service";
import { RoleService } from "./services/role.service";
import { PermissionService } from "./services/permission.service";
import { PageService } from "./services/page.service";
import { VendorService } from "./services/vendor.service";
import { VendorProfileService } from "./services/vendor-profile.service";
import { OptionsService } from "./services/options.service";
import { FaqService } from "./services/faq.service";
import { ProductCategoryService } from "./services/product-category.service";
import { ProductTagService } from "./services/product-tag.service";
import { ProductService } from "./services/product.service";

// Controllers
import type { IController } from "./controllers/interface/controller.interface";
import { HealthController } from "./controllers/health.controller";
import { UserController } from "./controllers/user.controller";
import { AuthController } from "./controllers/auth.controller";
import { RoleController } from "./controllers/role.controller";
import { PermissionController } from "./controllers/permission.controller";
import { PageController } from "./controllers/page.controller";
import { VendorController } from "./controllers/vendor.controller";
import { VendorProfileController } from "./controllers/vendor-profile.controller";
import { OptionsController } from "./controllers/options.controller";
import { FaqController } from "./controllers/faq.controller";
import { ProductCategoryController } from "./controllers/product-category.controller";
import { ProductTagController } from "./controllers/product-tag.controller";
import { ProductController } from "./controllers/product.controller";

// Types
import type { IServiceContext } from "./types/service.context";
import type { IDbContext } from "./types/db.context";

/**
 * 應用程式 Container
 */
export class AppContainer {
  public getControllers(): IController[] {
    /**
     * 建立 Repository Context (DB Context)
     */
    const dbContext: IDbContext = {
      logger: loggerInstance,
      prisma: prismaInstance.client,
    };

    /**
     * 建立 Repositories
     */
    const userRepo = new UserPrismaRepository(dbContext);
    const roleRepo = new RolePrismaRepository(dbContext);
    const permissionRepo = new PermissionPrismaRepository(dbContext);
    const pageRepo = new PagePrismaRepository(dbContext);
    const vendorRepo = new VendorPrismaRepository(dbContext);
    const vendorProfileRepo = new VendorProfilePrismaRepository(dbContext);
    const optionsRepo = new OptionsPrismaRepository(dbContext);
    const faqRepo = new FaqPrismaRepository(dbContext);
    const productCategoryRepo = new ProductCategoryPrismaRepository(dbContext);
    const productTagRepo = new ProductTagPrismaRepository(dbContext);
    const productRepo = new ProductPrismaRepository(dbContext);

    /**
     * 建立 Service 共用依賴
     */
    const ctx: IServiceContext = {
      logger: loggerInstance,
      prisma: prismaInstance.client,
      redis: redisInstance.client,
      repos: {
        user: userRepo,
        role: roleRepo,
        permission: permissionRepo,
        page: pageRepo,
        vendor: vendorRepo,
        vendorProfile: vendorProfileRepo,
        options: optionsRepo,
        faq: faqRepo,
        productCategory: productCategoryRepo,
        productTag: productTagRepo,
        product: productRepo,
      },
      get currentUser() {
        return requestContextStorage.getStore()?.currentUser;
      },
      get currentNodeId() {
        return requestContextStorage.getStore()?.currentNodeId;
      },
    };

    /**
     * 組裝 Services
     */
    const healthService = new HealthService(ctx);
    const userService = new UserService(ctx);
    const authService = new AuthService(ctx);
    const roleService = new RoleService(ctx);
    const permissionService = new PermissionService(ctx);
    const pageService = new PageService(ctx);
    const vendorService = new VendorService(ctx);
    const vendorProfileService = new VendorProfileService(ctx);
    const optionsService = new OptionsService(ctx);
    const faqService = new FaqService(ctx);
    const productCategoryService = new ProductCategoryService(ctx);
    const productTagService = new ProductTagService(ctx);
    const productService = new ProductService(ctx);

    /**
     * 組裝 Controllers
     */
    return [
      new HealthController(healthService),
      new UserController(userService),
      new AuthController(authService),
      new RoleController(roleService),
      new PermissionController(permissionService),
      new PageController(pageService),
      new VendorController(vendorService),
      new VendorProfileController(vendorProfileService),
      new OptionsController(optionsService),
      new FaqController(faqService),
      new ProductCategoryController(productCategoryService),
      new ProductTagController(productTagService),
      new ProductController(productService),
    ];
  }
}
