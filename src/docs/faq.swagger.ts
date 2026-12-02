// src/docs/faq.swagger.ts

/**
 * @openapi
 * /faq-categories:
 *   get:
 *     tags: ["Faq Categories"]
 *     summary: "取得問答分類列表"
 *     description: "取得目前操作組織的分類，依排序排列。"
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   post:
 *     tags: ["Faq Categories"]
 *     summary: "新增問答分類"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 example: "訂購問題"
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /faq-categories/{id}:
 *   put:
 *     tags: ["Faq Categories"]
 *     summary: "更新問答分類"
 *     description: "只能修改目前操作組織的分類。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: "問答分類 ID"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 example: "訂購問題"
 *               sortOrder:
 *                 type: integer
 *                 example: 1
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   delete:
 *     tags: ["Faq Categories"]
 *     summary: "刪除問答分類"
 *     description: "只能刪除目前操作組織的分類，並連帶刪除分類底下的問答。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: "問答分類 ID"
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /faqs:
 *   get:
 *     tags: ["Faqs"]
 *     summary: "取得問答列表"
 *     description: "取得目前操作組織指定分類的問答，依排序排列。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: integer
 *         description: "問答分類 ID"
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   post:
 *     tags: ["Faqs"]
 *     summary: "新增問答"
 *     description: "指定分類必須屬於目前操作的組織。"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [categoryId, title, content]
 *             properties:
 *               categoryId:
 *                 type: integer
 *                 example: 1
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 example: "如何訂購？"
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 example: "選擇商品後，依照結帳流程完成訂購。"
 *               sortOrder:
 *                 type: integer
 *                 default: 1
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /faqs/{id}:
 *   put:
 *     tags: ["Faqs"]
 *     summary: "更新問答"
 *     description: "只能修改目前操作組織的問答，更換分類時也只能選擇同組織分類。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: "問答 ID"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               categoryId:
 *                 type: integer
 *                 example: 1
 *               title:
 *                 type: string
 *                 minLength: 1
 *                 example: "如何訂購？"
 *               content:
 *                 type: string
 *                 minLength: 1
 *                 example: "選擇商品後，依照結帳流程完成訂購。"
 *               sortOrder:
 *                 type: integer
 *                 example: 1
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   delete:
 *     tags: ["Faqs"]
 *     summary: "刪除問答"
 *     description: "只能刪除目前操作組織的問答。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: "問答 ID"
 *     responses:
 *       200:
 *         description: "成功"
 */
