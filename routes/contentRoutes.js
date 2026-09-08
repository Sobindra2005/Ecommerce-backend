import express from 'express';
import { getHomeContent } from '../controllers/contentController.js';

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Content
 *   description: CMS and Home page content retrieval
 */

/**
 * @swagger
 * /api/v1/content/home:
 *   get:
 *     summary: Get home page content
 *     tags: [Content]
 *     responses:
 *       200:
 *         description: Home page content including hero banner, events, and categories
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
 */
router.route('/home').get(getHomeContent);

export default router;
