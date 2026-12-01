// src/docs/vendor-profile.swagger.ts

/**
 * @openapi
 * /vendor-profile:
 *   get:
 *     tags: ["Vendor Profile"]
 *     summary: "取得業者品牌資訊"
 *     description: "取得目前操作節點的品牌資訊，包含依排序排列的主視覺橫幅。"
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: "成功"
 *
 *   put:
 *     tags: ["Vendor Profile"]
 *     summary: "更新業者品牌資訊"
 *     description: "更新目前操作節點的品牌資訊。主視覺橫幅整批取代，空陣列代表清空。"
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [brandName, banners]
 *             properties:
 *               brandName:
 *                 type: string
 *                 minLength: 1
 *                 example: "高雄客運"
 *               description:
 *                 type: string
 *                 example: "提供旅遊與交通服務"
 *               brandImage:
 *                 type: string
 *                 example: "/uploads/brand.png"
 *               phone:
 *                 type: string
 *                 example: "07-1234567"
 *               email:
 *                 type: string
 *                 description: "聯絡 Email，可傳空字串；非空字串須符合 Email 格式。"
 *                 example: "service@example.com"
 *               address:
 *                 type: string
 *                 example: "高雄市三民區"
 *               banners:
 *                 type: array
 *                 maxItems: 5
 *                 items:
 *                   type: object
 *                   required: [imageUrl]
 *                   properties:
 *                     imageUrl:
 *                       type: string
 *                       minLength: 1
 *                       example: "/uploads/banner.png"
 *                     sortOrder:
 *                       type: integer
 *                       description: "未傳時依陣列順序從 1 開始設定。"
 *                       example: 1
 *     responses:
 *       200:
 *         description: "成功"
 */
