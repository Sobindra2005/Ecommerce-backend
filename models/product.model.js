import mongoose, { Schema } from 'mongoose';

// Schema for product variants (e.g., Different sizes or colors of the same product)
const productVariantSchema = new Schema({
    sku: {
        type: String,
        required: [true, 'SKU is required for a variant'],
        unique: true,
        trim: true
    },
    // e.g., Map {"Color": "Red", "Size": "M"}
    attributes: {
        type: Map,
        of: String, 
        required: true
    },
    price: {
        type: Number,
        required: [true, 'Variant price is required'],
        min: [0, 'Price cannot be negative']
    },
    stock: {
        type: Number,
        required: [true, 'Variant stock is required'],
        min: [0, 'Stock cannot be negative'],
        default: 0
    },
    images: [{
        type: String // URLs specific to this variant (e.g., the red shirt image)
    }]
});

// Main Product Schema
const productSchema = new Schema({
    name: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
        index: true,
        maxlength: [120, 'Product name cannot exceed 120 characters']
    },
    slug: {
        type: String,
        required: [true, 'Product slug is required'],
        unique: true,
        lowercase: true,
        index: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Product description is required']
    },
    shortDescription: {
        type: String,
        maxlength: [300, 'Short description cannot exceed 300 characters']
    },
    // The base price of the product (if no variants, this is the main price)
    basePrice: {
        type: Number,
        required: [true, 'Base price is required'],
        min: [0, 'Price cannot be negative']
    },
    discountPercentage: {
        type: Number,
        min: [0, 'Discount cannot be less than 0'],
        max: [100, 'Discount cannot exceed 100'],
        default: 0
    },
    // To link with a Category Model (Using String for now, can be ObjectId later)
    category: {
        type: String, 
        required: [true, 'Category is required'],
        index: true
    },
    brand: {
        type: String,
        required: [true, 'Brand is required'],
        trim: true
    },
    // Overall stock available (useful if the product doesn't have variants)
    totalStock: {
        type: Number,
        required: [true, 'Total stock is required'],
        min: [0, 'Stock cannot be negative'],
        default: 0
    },
    // Main product images
    images: [{
        url: {
            type: String,
            required: true
        },
        altText: {
            type: String
        }
    }],
    // E.g., Size, Color, etc. (Array of variants)
    variants: [productVariantSchema],
    // Key-value pairs for technical specs (e.g., {"Processor": "M1", "RAM": "16GB"})
    specifications: {
        type: Map,
        of: String 
    },
    // Searchable tags (e.g., ["laptop", "apple", "macbook"])
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    averageRating: {
        type: Number,
        min: [0, 'Rating must be at least 0'],
        max: [5, 'Rating cannot exceed 5'],
        default: 0
    },
    numberOfReviews: {
        type: Number,
        default: 0,
        min: 0
    },
    // To handle soft deletes or hiding products
    isActive: {
        type: Boolean,
        default: true,
        index: true
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt fields
});

// Middleware to calculate total stock based on variants before saving
productSchema.pre('save', function (next) {
    if (this.variants && this.variants.length > 0) {
        this.totalStock = this.variants.reduce((acc, variant) => acc + variant.stock, 0);
    }
    next();
});

export const Product = mongoose.model('Product', productSchema);
