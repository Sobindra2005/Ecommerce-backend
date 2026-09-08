import express from 'express';
import { getHomeContent } from '../controllers/contentController.js';

const router = express.Router();

router.route('/home').get(getHomeContent);

export default router;
