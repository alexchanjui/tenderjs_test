// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

const logger = {
  info: (msg: string) => console.log(`[SEED] ${msg}`),
  error: (msg: string, error?: unknown) => console.error(`[SEED] ${msg}`, error ?? ""),
};

// ==========================================
// 頁面資料
// ==========================================
const pagesData = [
  {
    pageCode: 100,
    name: "使用者管理",
    description: "管理使用者",
    routePath: "/users",
    isActive: true,
  },
  {
    pageCode: 200,
    name: "角色管理",
    description: "管理角色",
    routePath: "/roles",
    isActive: true,
  },
  {
    pageCode: 300,
    name: "頁面管理",
    description: "管理頁面",
    routePath: "/pages",
    isActive: true,
  },
  {
    pageCode: 400,
    name: "業者管理",
    description: "管理業者",
    routePath: "/vendors",
    isActive: true,
  },
  {
    pageCode: 500,
    name: "業者品牌管理",
    description: "管理業者品牌資訊",
    routePath: "/vendor-profile",
    isActive: true,
  },
  {
    pageCode: 600,
    name: "商品分類管理",
    description: "管理商品分類",
    routePath: "/product-categories",
    isActive: true,
  },
  {
    pageCode: 700,
    name: "商品標籤管理",
    description: "管理商品標籤",
    routePath: "/product-tags",
    isActive: true,
  },
  {
    pageCode: 800,
    name: "商品管理",
    description: "管理商品、方案、票種與梯次",
    routePath: "/products",
    isActive: true,
  },
];

// ==========================================
// 權限資料
// actionType：0 GET、1 POST、2 PUT、3 DELETE
// pageCode：0 代表不屬於頁面的系統 API
// ==========================================
const permissionsData = [
  // 0 - 系統 API
  {
    pageCode: 0,
    name: "system:health",
    apiPath: "/api/health",
    actionType: 0,
    isRequired: false,
    isActive: true,
    description: "健康檢測",
  },
  {
    pageCode: 0,
    name: "auth:login",
    apiPath: "/api/auth/login",
    actionType: 1,
    isRequired: false,
    isActive: true,
    description: "使用者登入",
  },
  {
    pageCode: 0,
    name: "auth:captcha",
    apiPath: "/api/auth/captcha",
    actionType: 0,
    isRequired: false,
    isActive: true,
    description: "取得登入驗證碼",
  },
  ...(process.env.NODE_ENV === "development"
    ? [
        {
          pageCode: 0,
          name: "auth:auto-login",
          apiPath: "/api/auth/auto-login",
          actionType: 1,
          isRequired: false,
          isActive: true,
          description: "自動登入",
        },
      ]
    : []),
  {
    pageCode: 0,
    name: "user:me",
    apiPath: "/api/users/me",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "取得當前登入使用者資訊",
  },
  {
    pageCode: 0,
    name: "user:update-me",
    apiPath: "/api/users/me",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新個人資料",
  },
  {
    pageCode: 0,
    name: "user:update-password",
    apiPath: "/api/users/me/password",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "修改個人密碼",
  },

  // 下拉選項
  {
    pageCode: 0,
    name: "options:roles",
    apiPath: "/api/options/roles",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "取得目前操作節點的角色選項",
  },
  {
    pageCode: 0,
    name: "options:nodes",
    apiPath: "/api/options/nodes",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "取得組織節點選項，僅營運帳號可使用",
  },
  {
    pageCode: 0,
    name: "options:faq-categories",
    apiPath: "/api/options/faq-categories",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "取得目前操作節點的問答分類選項",
  },
  {
    pageCode: 0,
    name: "options:product-categories",
    apiPath: "/api/options/product-categories",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "取得啟用中的商品分類選項",
  },
  {
    pageCode: 0,
    name: "options:product-tags",
    apiPath: "/api/options/product-tags",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "取得啟用中的商品標籤選項",
  },

  // 100 - 使用者管理
  {
    pageCode: 100,
    name: "user:list",
    apiPath: "/api/users",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢使用者列表",
  },
  {
    pageCode: 100,
    name: "user:create",
    apiPath: "/api/users",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增使用者",
  },
  {
    pageCode: 100,
    name: "user:update",
    apiPath: "/api/users/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新使用者資訊",
  },
  {
    pageCode: 100,
    name: "user:delete",
    apiPath: "/api/users/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除使用者",
  },

  // 200 - 角色管理
  {
    pageCode: 200,
    name: "role:list",
    apiPath: "/api/roles",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢角色列表",
  },
  {
    pageCode: 200,
    name: "role:create",
    apiPath: "/api/roles",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增角色",
  },
  {
    pageCode: 200,
    name: "role:update",
    apiPath: "/api/roles/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新角色資訊",
  },
  {
    pageCode: 200,
    name: "role:delete",
    apiPath: "/api/roles/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除角色",
  },
  {
    pageCode: 200,
    name: "role:update-pages",
    apiPath: "/api/roles/:id/pages",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新角色頁面權限",
  },

  // 300 - 頁面管理
  {
    pageCode: 300,
    name: "page:list",
    apiPath: "/api/pages",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢頁面列表",
  },
  {
    pageCode: 300,
    name: "page:create",
    apiPath: "/api/pages",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增頁面",
  },
  {
    pageCode: 300,
    name: "page:update",
    apiPath: "/api/pages/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新頁面",
  },
  {
    pageCode: 300,
    name: "page:delete",
    apiPath: "/api/pages/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除頁面",
  },

  // 400 - 業者管理
  {
    pageCode: 400,
    name: "vendor:list",
    apiPath: "/api/vendors",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢業者列表",
  },
  {
    pageCode: 400,
    name: "vendor:create",
    apiPath: "/api/vendors",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增業者",
  },
  {
    pageCode: 400,
    name: "vendor:update",
    apiPath: "/api/vendors/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新業者資訊",
  },
  {
    pageCode: 400,
    name: "vendor:delete",
    apiPath: "/api/vendors/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除業者",
  },
  {
    pageCode: 400,
    name: "vendor:pages",
    apiPath: "/api/vendors/:id/pages",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新業者頁面權限",
  },

  // 500 - 業者品牌管理
  {
    pageCode: 500,
    name: "vendor-profile:detail",
    apiPath: "/api/vendor-profile",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢業者品牌資訊",
  },
  {
    pageCode: 500,
    name: "vendor-profile:update",
    apiPath: "/api/vendor-profile",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新業者品牌資訊",
  },

  // 500 - 業者品牌管理：問答分類
  {
    pageCode: 500,
    name: "faq-category:list",
    apiPath: "/api/faq-categories",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢問答分類列表",
  },
  {
    pageCode: 500,
    name: "faq-category:create",
    apiPath: "/api/faq-categories",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增問答分類",
  },
  {
    pageCode: 500,
    name: "faq-category:update",
    apiPath: "/api/faq-categories/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新問答分類",
  },
  {
    pageCode: 500,
    name: "faq-category:delete",
    apiPath: "/api/faq-categories/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除問答分類",
  },

  // 500 - 業者品牌管理：問答
  {
    pageCode: 500,
    name: "faq:list",
    apiPath: "/api/faqs",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢問答列表",
  },
  {
    pageCode: 500,
    name: "faq:create",
    apiPath: "/api/faqs",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增問答",
  },
  {
    pageCode: 500,
    name: "faq:update",
    apiPath: "/api/faqs/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新問答",
  },
  {
    pageCode: 500,
    name: "faq:delete",
    apiPath: "/api/faqs/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除問答",
  },

  // 600 - 商品分類管理
  {
    pageCode: 600,
    name: "product-category:list",
    apiPath: "/api/product-categories",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢商品分類列表",
  },
  {
    pageCode: 600,
    name: "product-category:create",
    apiPath: "/api/product-categories",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增商品分類",
  },
  {
    pageCode: 600,
    name: "product-category:update",
    apiPath: "/api/product-categories/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新商品分類",
  },
  {
    pageCode: 600,
    name: "product-category:delete",
    apiPath: "/api/product-categories/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除商品分類",
  },

  // 700 - 商品標籤管理
  {
    pageCode: 700,
    name: "product-tag:list",
    apiPath: "/api/product-tags",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢商品標籤列表",
  },
  {
    pageCode: 700,
    name: "product-tag:create",
    apiPath: "/api/product-tags",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增商品標籤",
  },
  {
    pageCode: 700,
    name: "product-tag:update",
    apiPath: "/api/product-tags/:id",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新商品標籤",
  },
  {
    pageCode: 700,
    name: "product-tag:delete",
    apiPath: "/api/product-tags/:id",
    actionType: 3,
    isRequired: true,
    isActive: true,
    description: "刪除商品標籤",
  },
  // 800 - 商品管理
  {
    pageCode: 800,
    name: "product:list",
    apiPath: "/api/products",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢商品列表",
  },
  {
    pageCode: 800,
    name: "product:detail",
    apiPath: "/api/products/:productId",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢商品詳細資訊",
  },
  {
    pageCode: 800,
    name: "product:create",
    apiPath: "/api/products",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增商品",
  },
  {
    pageCode: 800,
    name: "product:update",
    apiPath: "/api/products/:productId",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新商品與上下架設定",
  },

  // 800 - 商品管理：方案
  {
    pageCode: 800,
    name: "product-plan:list",
    apiPath: "/api/products/:productId/plans",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢商品方案列表",
  },
  {
    pageCode: 800,
    name: "product-plan:create",
    apiPath: "/api/products/:productId/plans",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增商品方案",
  },
  {
    pageCode: 800,
    name: "product-plan:update",
    apiPath: "/api/products/:productId/plans/:planId",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新商品方案",
  },

  // 800 - 商品管理：票種
  {
    pageCode: 800,
    name: "product-ticket-type:list",
    apiPath: "/api/products/plans/:planId/ticket-types",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢方案票種列表",
  },
  {
    pageCode: 800,
    name: "product-ticket-type:create",
    apiPath: "/api/products/plans/:planId/ticket-types",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增方案票種",
  },
  {
    pageCode: 800,
    name: "product-ticket-type:update",
    apiPath: "/api/products/plans/:planId/ticket-types/:ticketTypeId",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新方案票種名稱與說明",
  },

  // 800 - 商品管理：梯次
  {
    pageCode: 800,
    name: "product-session:list",
    apiPath: "/api/products/plans/:planId/sessions",
    actionType: 0,
    isRequired: true,
    isActive: true,
    description: "查詢方案梯次列表",
  },
  {
    pageCode: 800,
    name: "product-session:create",
    apiPath: "/api/products/plans/:planId/sessions",
    actionType: 1,
    isRequired: true,
    isActive: true,
    description: "新增方案梯次，支援一筆或多筆",
  },
  {
    pageCode: 800,
    name: "product-session:update",
    apiPath: "/api/products/plans/:planId/sessions/:sessionId",
    actionType: 2,
    isRequired: true,
    isActive: true,
    description: "更新方案梯次時間與名額",
  },
];

async function main(): Promise<void> {
  logger.info("開始建立初始資料...");

  // ==========================================
  // Step 1：同步頁面
  // ==========================================
  logger.info(`同步 Pages（${pagesData.length} 筆）...`);

  const pageIdByCode = new Map<number, number>();

  for (const page of pagesData) {
    const ruleName = permissionsData.find((rule) => rule.pageCode === page.pageCode)?.name;

    const rule = ruleName
      ? await prisma.permission.findUnique({
          where: {
            name: ruleName,
          },
        })
      : null;

    // 沿用原本透過權限關聯、頁面代碼或路徑尋找既有頁面的邏輯
    const existing =
      rule?.pageId != null
        ? await prisma.page.findUnique({
            where: {
              id: rule.pageId,
            },
          })
        : await prisma.page.findFirst({
            where: {
              OR: [{ pageCode: page.pageCode }, { routePath: page.routePath }],
            },
          });

    // 更新既有頁面時，不變更原本的頁面代碼
    const { pageCode, ...metadata } = page;

    const saved = existing
      ? await prisma.page.update({
          where: {
            id: existing.id,
          },
          data: metadata,
        })
      : await prisma.page.create({
          data: page,
        });

    pageIdByCode.set(pageCode, saved.id);
  }

  logger.info("Pages 同步完成");

  // ==========================================
  // Step 2：同步 API 權限
  // ==========================================
  logger.info(`同步 Permissions（${permissionsData.length} 筆）...`);

  for (const { pageCode, ...permission } of permissionsData) {
    const pageId = pageCode === 0 ? null : pageIdByCode.get(pageCode);

    if (pageId === undefined) {
      throw new Error(`頁面代碼 ${pageCode} 不存在`);
    }

    const data = {
      ...permission,
      pageId,
    };

    await prisma.permission.upsert({
      where: {
        name: permission.name,
      },
      update: data,
      create: data,
    });
  }

  logger.info("Permissions 同步完成");

  // ==========================================
  // Step 3：建立營運節點
  // ==========================================
  const operatorNode = await prisma.node.upsert({
    where: {
      code: "OPS",
    },
    update: {
      name: "營運",
      type: "OPERATOR",
      description: "系統營運節點",
      isActive: true,
    },
    create: {
      code: "OPS",
      name: "營運",
      type: "OPERATOR",
      description: "系統營運節點",
      isActive: true,
    },
  });

  logger.info("營運節點同步完成");

  // ==========================================
  // Step 4：建立營運最高管理員角色
  // ==========================================
  // 依最高管理員標記查詢，不再用角色名稱判斷身分
  let superAdminRole = await prisma.role.findFirst({
    where: {
      nodeId: operatorNode.id,
      isSuperAdmin: true,
    },
  });

  if (!superAdminRole) {
    superAdminRole = await prisma.role.create({
      data: {
        name: "營運最高管理員",
        description: "營運最高管理員",
        isActive: true,
        nodeId: operatorNode.id,
        isSuperAdmin: true,
      },
    });
  }

  logger.info("營運最高管理員角色建立完成");

  // ==========================================
  // Step 5：同步營運與最高管理員的頁面權限
  // ==========================================
  const activePages = await prisma.page.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  await prisma.$transaction(async (tx) => {
    // 清除營運原本的頁面授權
    await tx.nodePage.deleteMany({
      where: {
        nodeId: operatorNode.id,
      },
    });

    // 清除營運最高管理員原本的頁面權限
    await tx.rolePage.deleteMany({
      where: {
        roleId: superAdminRole.id,
      },
    });

    if (activePages.length > 0) {
      // 營運可使用所有啟用頁面
      await tx.nodePage.createMany({
        data: activePages.map((page) => ({
          nodeId: operatorNode.id,
          pageId: page.id,
        })),
      });

      // 營運最高管理員擁有相同的頁面權限
      await tx.rolePage.createMany({
        data: activePages.map((page) => ({
          roleId: superAdminRole.id,
          pageId: page.id,
        })),
      });
    }
  });

  logger.info(`營運與最高管理員頁面權限同步完成（${activePages.length} 筆）`);

  // ==========================================
  // Step 6：建立初始管理員帳號
  // ==========================================
  const password = await bcrypt.hash("password123", 10);

  await prisma.user.upsert({
    where: {
      account: "admin",
    },
    update: {
      roleId: superAdminRole.id,
      nodeId: operatorNode.id,
    },
    create: {
      account: "admin",
      username: "Admin",
      email: "admin@example.com",
      password,
      isActive: true,
      roleId: superAdminRole.id,
      nodeId: operatorNode.id,
    },
  });

  logger.info("管理員帳號同步完成");

  // ==========================================
  // Step 7：建立營運品牌資訊
  // ==========================================
  await prisma.vendorProfile.upsert({
    where: {
      nodeId: operatorNode.id,
    },
    update: {},
    create: {
      nodeId: operatorNode.id,
      brandName: operatorNode.name,
    },
  });

  logger.info("營運品牌資訊建立完成");
  logger.info("Seed 完成");
}

main()
  .catch((error: unknown) => {
    logger.error("Seed 執行失敗", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
