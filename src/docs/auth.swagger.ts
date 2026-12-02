// src/docs/auth.swagger.ts

/**
 * @openapi
 * /auth/captcha:
 *   get:
 *     tags: ["Auth"]
 *     summary: "取得登入驗證碼"
 *     description: "驗證碼有效時間為五分鐘。"
 *     security: []
 *     responses:
 *       200:
 *         description: "成功，回傳 captchaId 與 svg。"
 *
 * /auth/login:
 *   post:
 *     tags: ["Auth"]
 *     summary: "使用者登入"
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [account, password, captchaId, captcha]
 *             properties:
 *               account:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "admin"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 16
 *                 example: "password123"
 *               captchaId:
 *                 type: string
 *                 example: "4e31dfce-2577-43e5-868f-82cea52024e6"
 *               captcha:
 *                 type: string
 *                 description: "圖片中的驗證碼，不區分大小寫。"
 *                 example: "ab2c"
 *     responses:
 *       200:
 *         description: "成功，回傳 token 與 user。"
 *
 * /auth/auto-login:
 *   post:
 *     tags: ["Auth"]
 *     summary: "自動登入"
 *     description: "僅開發環境提供，使用帳號、密碼登入，不需驗證碼。"
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [account, password]
 *             properties:
 *               account:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 20
 *                 example: "admin"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 maxLength: 16
 *                 example: "password123"
 *     responses:
 *       200:
 *         description: "成功，回傳 token 與 user。"
 */
