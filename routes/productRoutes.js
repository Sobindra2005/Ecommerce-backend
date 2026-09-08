import { Router } from 'express';
import { 
    getProducts, 
    getProductBySlug, 
    getRecommendedProducts 
} from '../controllers/productController.js';

const router = Router();

// Routes
router.get('/', getProducts);
router.get('/recommended/:slug', getRecommendedProducts);

// Dynamic routes (e.g., /:slug) must go at the bottom so they don't catch static routes like /recommended
router.get('/:slug', getProductBySlug); 

export default router;
