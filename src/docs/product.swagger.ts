// src/docs/product.swagger.ts

/**
 * @openapi
 * components:
 *   schemas:
 *     ProductRequest:
 *       type: object
 *       properties:
 *         type:
 *           type: string
 *           enum:
 *             - DAY_TOUR
 *             - MULTI_DAY_TOUR
 *             - EXPERIENCE
 *             - ATTRACTION_TICKET
 *           description: 商品類型。已有方案後不可變更。
 *           example: DAY_TOUR
 *         name:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *           example: 高雄港都一日遊
 *         categoryId:
 *           type: integer
 *           nullable: true
 *           minimum: 1
 *           description: 商品分類 ID，傳入 null 可清除分類。
 *           example: 1
 *         city:
 *           type: string
 *           nullable: true
 *           maxLength: 20
 *           example: 高雄市
 *         address:
 *           type: string
 *           nullable: true
 *           maxLength: 300
 *           example: 高雄市鼓山區蓬萊路
 *         coverImage:
 *           type: string
 *           nullable: true
 *           description: 封面圖片路徑或網址。
 *           example: /uploads/products/cover.jpg
 *         content:
 *           type: string
 *           nullable: true
 *           description: 完整商品內容。
 *           example: "<p>探索高雄港灣景點，體驗在地文化。</p>"
 *         images:
 *           type: array
 *           description: 商品圖片集。更新時會取代原本圖片，傳入空陣列可清空，未傳入則保留。
 *           items:
 *             type: object
 *             required:
 *               - imageUrl
 *             properties:
 *               imageUrl:
 *                 type: string
 *                 minLength: 1
 *                 example: /uploads/products/image-1.jpg
 *               sortOrder:
 *                 type: integer
 *                 minimum: 1
 *                 description: 未指定時，依陣列順序從 1 開始。
 *                 example: 1
 *         tagIds:
 *           type: array
 *           uniqueItems: true
 *           description: 商品標籤 ID。更新時會取代原本標籤，傳入空陣列可清空，未傳入則保留。
 *           items:
 *             type: integer
 *             minimum: 1
 *           example: [1, 2]
 *
 * /products:
 *   get:
 *     tags: ["Products"]
 *     summary: 取得商品列表
 *     description: 查詢目前操作組織的商品。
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
 *         description: 商品名稱關鍵字
 *     responses:
 *       200:
 *         description: 成功
 *
 *   post:
 *     tags: ["Products"]
 *     summary: 建立商品
 *     description: 在目前操作組織建立商品，初始狀態為未上架。
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: "#/components/schemas/ProductRequest"
 *               - type: object
 *                 required:
 *                   - type
 *                   - name
 *     responses:
 *       200:
 *         description: 成功
 *
 * /products/{productId}:
 *   get:
 *     tags: ["Products"]
 *     summary: 取得商品詳細資訊
 *     description: 取得目前操作組織的商品，包含分類、圖片與標籤。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 商品 ID
 *     responses:
 *       200:
 *         description: 成功
 *
 *   put:
 *     tags: ["Products"]
 *     summary: 更新商品
 *     description: 更新目前操作組織的商品，包含立即上架、排程上架與下架。已有方案後不可變更商品類型。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 商品 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             allOf:
 *               - $ref: "#/components/schemas/ProductRequest"
 *               - type: object
 *                 properties:
 *                   isPublished:
 *                     type: boolean
 *                     description: true 為開放上架，false 為下架。未傳入則保留原狀態。
 *                     example: true
 *                   publishAt:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *                     description: 排程上架時間。明確傳入 isPublished 為 true，但未指定時間或傳入 null 時，立即上架。下架時會清除此欄位。
 *                     example: "2027-01-10T01:00:00.000Z"
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /products/{productId}/plans:
 *   get:
 *     tags: ["Products"]
 *     summary: 取得商品方案列表
 *     description: 查詢目前操作組織中指定商品的所有方案，包含停用方案。沒有符合資料時回傳空陣列。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 商品 ID
 *     responses:
 *       200:
 *         description: 成功
 *
 *   post:
 *     tags: ["Products"]
 *     summary: 建立商品方案
 *     description: 在目前操作組織的指定商品下建立方案。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 商品 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: 港都經典行程
 *               description:
 *                 type: string
 *                 nullable: true
 *                 example: 包含景點導覽與往返接送。
 *               isActive:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       200:
 *         description: 成功
 *
 * /products/{productId}/plans/{planId}:
 *   put:
 *     tags: ["Products"]
 *     summary: 更新商品方案
 *     description: 更新方案名稱、說明或啟用狀態，方案必須屬於目前操作組織的指定商品。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 商品 ID
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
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
 *                 example: 港都經典行程
 *               description:
 *                 type: string
 *                 nullable: true
 *                 description: 傳入 null 可清除說明。
 *                 example: 包含景點導覽與往返接送。
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /products/plans/{planId}/ticket-types:
 *   get:
 *     tags: ["Products"]
 *     summary: 取得方案票種列表
 *     description: 查詢目前操作組織的指定方案票種。沒有符合資料時回傳空陣列，價格以固定兩位小數的字串回傳。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
 *     responses:
 *       200:
 *         description: 成功
 *
 *   post:
 *     tags: ["Products"]
 *     summary: 建立方案票種
 *     description: 在目前操作組織的指定方案下建立票種，價格建立後不可修改。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *                 example: 成人票
 *               description:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 300
 *                 example: 適用於一般成人
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 100000
 *                 multipleOf: 0.01
 *                 description: 票種價格，最多兩位小數，建立後不可修改。
 *                 example: 1200
 *     responses:
 *       200:
 *         description: 成功
 *
 * /products/plans/{planId}/ticket-types/{ticketTypeId}:
 *   put:
 *     tags: ["Products"]
 *     summary: 更新方案票種
 *     description: 僅更新名稱與說明，不接受價格欄位。票種必須屬於目前操作組織的指定方案。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
 *       - in: path
 *         name: ticketTypeId
 *         required: true
 *         schema:
 *           type: integer
 *           minimum: 1
 *         description: 票種 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 1
 *                 maxLength: 50
 *                 example: 成人票
 *               description:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 300
 *                 description: 傳入 null 可清除說明。
 *                 example: 適用於一般成人
 *     responses:
 *       200:
 *         description: 成功
 */

/**
 * @openapi
 * /products/plans/{planId}/sessions:
 *   get:
 *     tags: ["Products"]
 *     summary: 取得方案梯次列表
 *     description: 查詢目前操作組織的指定方案梯次，依開始時間排序。包含已過期梯次，沒有符合資料時回傳空陣列。bookingDeadline 為開始前 24 小時。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
 *     responses:
 *       200:
 *         description: 成功
 *
 *   post:
 *     tags: ["Products"]
 *     summary: 批次建立方案梯次
 *     description: 一次建立 1 至 100 個梯次。結束時間必須晚於開始時間，同一方案不可有起迄時間完全相同的梯次。任一筆失敗時，全部取消。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sessions
 *             properties:
 *               sessions:
 *                 type: array
 *                 minItems: 1
 *                 maxItems: 100
 *                 items:
 *                   type: object
 *                   required:
 *                     - startAt
 *                     - endAt
 *                     - capacity
 *                   properties:
 *                     startAt:
 *                       type: string
 *                       format: date-time
 *                       description: 開始時間，請包含時區。
 *                       example: "2027-01-10T09:00:00+08:00"
 *                     endAt:
 *                       type: string
 *                       format: date-time
 *                       description: 結束時間，請包含時區。
 *                       example: "2027-01-10T17:00:00+08:00"
 *                     capacity:
 *                       type: integer
 *                       minimum: 1
 *                       description: 此梯次總名額，各票種共用。
 *                       example: 30
 *     responses:
 *       200:
 *         description: 成功
 *
 * /products/plans/{planId}/sessions/{sessionId}:
 *   put:
 *     tags: ["Products"]
 *     summary: 更新方案梯次
 *     description: 更新梯次時間與總名額。未傳入的欄位保留原值，更新後的結束時間必須晚於開始時間。梯次必須屬於目前操作組織的指定方案。
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 方案 ID
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: 梯次 ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               startAt:
 *                 type: string
 *                 format: date-time
 *                 description: 開始時間，請包含時區。
 *                 example: "2027-01-10T09:00:00+08:00"
 *               endAt:
 *                 type: string
 *                 format: date-time
 *                 description: 結束時間，請包含時區。
 *                 example: "2027-01-10T18:00:00+08:00"
 *               capacity:
 *                 type: integer
 *                 minimum: 1
 *                 description: 此梯次總名額，各票種共用。
 *                 example: 40
 *     responses:
 *       200:
 *         description: 成功
 */
