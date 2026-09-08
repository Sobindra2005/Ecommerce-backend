import { Router } from 'express';
import { checkHealth } from '../controllers/healthController.js';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Health
 *   description: API health checks
 */

/**
 * @swagger
 * /api/v1/health:
 *   get:
 *     summary: Check API health status
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Server is up and running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     uptime:
 *                       type: number
 *                     timestamp:
 *                       type: string
 */
router.get('/', checkHealth);

export default router;
