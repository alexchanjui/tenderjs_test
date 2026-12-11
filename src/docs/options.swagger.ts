// src/docs/options.swagger.ts

/**
 * @openapi
 * /options/roles:
 *   get:
 *     tags: ["Options"]
 *     summary: 取得角色選項
 *     description: 取得目前操作節點已啟用的角色，回傳 label 與 value。
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /options/nodes:
 *   get:
 *     tags: ["Options"]
 *     summary: 取得組織節點選項
 *     description: 僅營運帳號可使用，回傳已啟用組織的 label、value、code、type 與 pageCodes。
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /options/faq-categories:
 *   get:
 *     tags: ["Options"]
 *     summary: 取得問答分類選項
 *     description: 取得目前操作節點的問答分類，包含停用分類，依排序排列，回傳 label 與 value。
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /options/product-categories:
 *   get:
 *     tags: ["Options"]
 *     summary: 取得商品分類選項
 *     description: 取得所有啟用中的商品分類，不分組織、不分頁，依名稱排序，回傳 label 與 value。
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /options/product-tags:
 *   get:
 *     tags: ["Options"]
 *     summary: 取得商品標籤選項
 *     description: 取得所有啟用中的商品標籤，不分組織、不分頁，依名稱排序，回傳 label 與 value。
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: 成功
 */
