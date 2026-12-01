// src/docs/vendor.swagger.ts

/**
 * @openapi
 * /vendors:
 *   get:
 *     tags: ["營運｜Vendors"]
 *     summary: "取得業者列表"
 *     description: "包含營運與業者節點。"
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
 *         description: "業者名稱或代碼關鍵字"
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   post:
 *     tags: ["營運｜Vendors"]
 *     summary: "建立業者"
 *     description: "同時建立業者節點、品牌資訊、最高管理員角色與首位管理員帳號。"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code, name, admin]
 *             properties:
 *               code:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: "0067"
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: "高雄客運"
 *               description:
 *                 type: string
 *                 maxLength: 200
 *                 example: "高雄客運業者節點"
 *               admin:
 *                 type: object
 *                 required: [account, username, email, password]
 *                 properties:
 *                   account:
 *                     type: string
 *                     minLength: 2
 *                     maxLength: 50
 *                     example: "kaohadmin"
 *                   username:
 *                     type: string
 *                     minLength: 2
 *                     maxLength: 50
 *                     example: "業者管理員"
 *                   email:
 *                     type: string
 *                     format: email
 *                     example: "kaohadmin@example.com"
 *                   password:
 *                     type: string
 *                     format: password
 *                     minLength: 6
 *                     maxLength: 100
 *                     example: "password123"
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /vendors/{id}:
 *   put:
 *     tags: ["營運｜Vendors"]
 *     summary: "更新業者"
 *     description: "可更新業者名稱、說明與啟用狀態；不可修改營運節點。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: "業者節點 ID"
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
 *                 maxLength: 100
 *                 example: "高雄客運"
 *               description:
 *                 type: string
 *                 maxLength: 200
 *                 example: "高雄客運業者節點"
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   delete:
 *     tags: ["營運｜Vendors"]
 *     summary: "刪除業者"
 *     description: "不可刪除營運節點；業者仍有使用者或角色時，須先處理關聯資料。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: "業者節點 ID"
 *     responses:
 *       200:
 *         description: "成功"
 *
 * /vendors/{id}/pages:
 *   put:
 *     tags: ["營運｜Vendors"]
 *     summary: "更新業者頁面權限"
 *     description: "同步最高管理員頁面權限，並移除一般角色超出授權範圍的頁面。不可修改營運節點的頁面權限；空陣列代表清空授權。"
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: "業者節點 ID"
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
 *                 example: [100, 200, 500]
 *     responses:
 *       200:
 *         description: "成功"
 */
