// src/docs/user.swagger.ts

/**
 * @openapi
 * /users:
 *   get:
 *     tags: ["Users"]
 *     summary: "取得使用者列表"
 *     description: "查詢目前操作組織的使用者。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: "頁碼"
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: "每頁筆數"
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *           maxLength: 20
 *         description: "關鍵字"
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   post:
 *     tags: ["Users"]
 *     summary: "建立使用者"
 *     description: "在目前操作的組織建立使用者，指定角色必須屬於相同組織。"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [account, username, email, password]
 *             properties:
 *               account:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "staff01"
 *               username:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "訂單人員"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "staff01@example.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 16
 *                 example: "password123"
 *               roleId:
 *                 type: string
 *                 format: uuid
 *                 description: "角色 ID，可不傳。"
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /users/me:
 *   get:
 *     tags: ["Users"]
 *     summary: "取得個人資料"
 *     description: "取得目前登入者的資料與頁面代碼，不受目前切換的組織影響。"
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   put:
 *     tags: ["Users"]
 *     summary: "更新個人資料"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email]
 *             properties:
 *               username:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "管理員"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "admin@example.com"
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /users/me/password:
 *   put:
 *     tags: ["Users"]
 *     summary: "修改個人密碼"
 *     description: "須驗證舊密碼，且新密碼不可與目前密碼相同。"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [oldPassword, newPassword]
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 16
 *                 example: "password123"
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 16
 *                 example: "newPassword123"
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /users/{id}:
 *   put:
 *     tags: ["Users"]
 *     summary: "更新使用者"
 *     description: "只能修改目前操作組織的使用者，最高管理員帳號不可透過此功能修改。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: "使用者 ID"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               account:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "staff01"
 *               username:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "訂單人員"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "staff01@example.com"
 *               roleId:
 *                 type: string
 *                 format: uuid
 *                 description: "角色必須屬於相同組織。"
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   delete:
 *     tags: ["Users"]
 *     summary: "刪除使用者"
 *     description: "只能刪除目前操作組織的使用者，不可刪除自己或最高管理員帳號。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: "使用者 ID"
 *     responses:
 *       200:
 *         description: "成功"
 */
