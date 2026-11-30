// src/docs/role.swagger.ts

/**
 * @openapi
 * /roles:
 *   get:
 *     tags: ["營運端／業者端｜Roles"]
 *     summary: 取得目前操作組織的角色列表
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: 頁碼
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 20
 *         description: 每頁筆數
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *           maxLength: 20
 *         description: 關鍵字
 *     responses:
 *       200:
 *         description: 成功
 *
 *   post:
 *     tags: ["營運端／業者端｜Roles"]
 *     summary: 建立角色
 *     description: 在目前操作的組織建立一般角色，不開放設定最高管理員標記。
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: 訂單管理人員
 *               description:
 *                 type: string
 *                 maxLength: 200
 *                 example: 負責處理訂單
 *     responses:
 *       200:
 *         description: 成功
 *
 * /roles/{id}:
 *   put:
 *     tags: ["營運端／業者端｜Roles"]
 *     summary: 更新角色
 *     description: 僅能修改目前操作組織的一般角色，不允許修改最高管理員角色。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 角色 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: 訂單管理人員
 *               description:
 *                 type: string
 *                 maxLength: 200
 *                 example: 負責處理訂單
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: 成功
 *
 *   delete:
 *     tags: ["營運端／業者端｜Roles"]
 *     summary: 刪除角色
 *     description: 僅能刪除目前操作組織的一般角色；最高管理員或仍有使用者的角色不可刪除。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 角色 ID
 *     responses:
 *       200:
 *         description: 成功
 *
 * /roles/{id}/pages:
 *   put:
 *     tags: ["營運端／業者端｜Roles"]
 *     summary: 更新角色頁面權限
 *     description: 僅能設定目前操作組織的一般角色，權限不可超出組織授權範圍。最高管理員不可手動修改；空陣列代表清空頁面權限。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 角色 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [pageCodes]
 *             properties:
 *               pageCodes:
 *                 type: array
 *                 uniqueItems: true
 *                 items:
 *                   type: integer
 *                 example: [100, 200]
 *     responses:
 *       200:
 *         description: 成功
 */
