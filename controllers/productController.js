import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { Product } from '../models/product.model.js';

// @desc    Get all products (Listing, Search, Filter)
// @route   GET /api/v1/products
// @access  Public
export const getProducts = asyncHandler(async (req, res) => {
    const { keyword, category, brand, sort, page = 1, limit = 12, minPrice, maxPrice, sizes } = req.query;

    const baseQuery = { isActive: true };

    // Search by keyword in name or tags
    if (keyword) {
        baseQuery.$or = [
            { name: { $regex: keyword, $options: 'i' } },
            { tags: { $regex: keyword, $options: 'i' } }
        ];
    }

    // Filter by Category or Brand
    if (category) baseQuery.category = category;
    if (brand) baseQuery.brand = brand;

    // Filter by Price Range
    if (minPrice || maxPrice) {
        baseQuery.basePrice = {};
        if (minPrice) baseQuery.basePrice.$gte = Number(minPrice);
        if (maxPrice) baseQuery.basePrice.$lte = Number(maxPrice);
    }

    const query = { ...baseQuery };

    // Filter by Sizes
    if (sizes) {
        const sizeArray = sizes.split(',');
        query['variants.attributes.Size'] = { $in: sizeArray };
    }

    // Sorting Logic
    let sortOption = { createdAt: -1 }; // Default: New Arrivals
    if (sort === 'price_asc') sortOption = { basePrice: 1 };
    if (sort === 'price_desc') sortOption = { basePrice: -1 };
    if (sort === 'rating') sortOption = { averageRating: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    // ONLY select fields needed for listing (Frontend optimization)
    // Exclude heavy fields like descriptions, variants, specifications
    const products = await Product.find(query)
        .select('name slug brand basePrice discountPercentage category averageRating numberOfReviews images')
        .sort(sortOption)
        .skip(skip)
        .limit(Number(limit));

    // Optimize Payload: The frontend only needs ONE image for a product card
    const optimizedProducts = products.map(product => {
        const p = product.toObject();
        p.thumbnail = p.images && p.images.length > 0 ? p.images[0].url : null;
        delete p.images; // Remove the full image array to save bandwidth
        return p;
    });

    const total = await Product.countDocuments(query);

    // Compute size facets based on base query (excluding size filters)
    const sizeFacets = await Product.aggregate([
        { $match: baseQuery },
        { $unwind: "$variants" },
        { $group: { _id: { productId: "$_id", size: "$variants.attributes.Size" } } },
        { $group: { _id: "$_id.size", count: { $sum: 1 } } }
    ]);

    const sizeCounts = { XS: 0, S: 0, M: 0, L: 0, XL: 0 };
    sizeFacets.forEach(facet => {
        if (facet._id) {
            sizeCounts[facet._id.toUpperCase()] = facet.count;
        }
    });

    return res.status(200).json(
        new ApiResponse(200, {
            products: optimizedProducts,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            total,
            sizeCounts
        }, "Products fetched successfully")
    );
});

// @desc    Get product details by slug
// @route   GET /api/v1/products/:slug
// @access  Public
export const getProductBySlug = asyncHandler(async (req, res) => {
    // Send full data for the product detail page, but exclude admin-only fields
    const product = await Product.findOne({ slug: req.params.slug, isActive: true })
        .select('-isActive -createdAt -updatedAt -__v').lean(); 

    if (!product) {
        throw new ApiError(404, "Product not found");
    }

    // Fetch 4 recommended products based on the same category
    const recommended = await Product.find({ 
        category: product.category,
        slug: { $ne: product.slug },
        isActive: true 
    })
    .select('name slug brand basePrice discountPercentage averageRating images')
    .sort({ averageRating: -1 })
    .limit(4)
    .lean();

    const optimizedRecommended = recommended.map(rec => {
        rec.thumbnail = rec.images && rec.images.length > 0 ? rec.images[0].url : null;
        delete rec.images;
        return rec;
    });

    const responsePayload = {
        ...product,
        youMayAlsoLike: optimizedRecommended
    };

    return res.status(200).json(
        new ApiResponse(200, responsePayload, "Product details fetched successfully")
    );
});

// @desc    Get recommended products
// @route   GET /api/v1/products/recommended/:slug
// @access  Public
export const getRecommendedProducts = asyncHandler(async (req, res) => {
    const { slug } = req.params;
    
    // Find the current product to know its category
    const currentProduct = await Product.findOne({ slug }).select('category');
    
    if (!currentProduct) {
        throw new ApiError(404, "Product not found to fetch recommendations");
    }

    // Find other products in the same category
    const recommended = await Product.find({ 
            category: currentProduct.category,
            slug: { $ne: slug }, // Exclude the current product
            isActive: true 
        })
        .select('name slug brand basePrice discountPercentage averageRating images') // Minimal payload
        .sort({ averageRating: -1 }) // Sort by highest rated
        .limit(4);

    const optimizedRecommended = recommended.map(product => {
        const p = product.toObject();
        p.thumbnail = p.images && p.images.length > 0 ? p.images[0].url : null;
        delete p.images;
        return p;
    });

    return res.status(200).json(
        new ApiResponse(200, optimizedRecommended, "Recommended products fetched")
    );
});
