import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import { Product } from '../models/product.model.js';
import { data as ebayData } from './data.js';

dotenv.config();

const sizes = ["S", "M", "L", "XL"];
const colors = ["Black", "White", "Navy", "Red", "Grey", "Olive"];

const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];

const generateProducts = () => {
  const products = [];

  ebayData.forEach((item) => {
    try {
      const basePrice = parseFloat(item.price?.value || 0);
      
      const images = [];
      
      // Preferred High-Res from thumbnailImages if present
      if (item.thumbnailImages && item.thumbnailImages.length > 0) {
        item.thumbnailImages.forEach(img => {
            images.push({ url: img.imageUrl, altText: item.title });
        });
      } else if (item.image && item.image.imageUrl) {
        images.push({ url: item.image.imageUrl.replace('s-l225', 's-l960'), altText: item.title });
      }

      if (item.additionalImages) {
        item.additionalImages.forEach(img => {
            images.push({ url: img.imageUrl.replace('s-l225', 's-l960'), altText: item.title });
        });
      }
      
      // Fallback if no images are found at all
      if (images.length === 0) {
        images.push({ url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', altText: 'Default' });
      }

      // Generate 1 to 3 variants
      const numVariants = faker.number.int({ min: 1, max: 3 });
      const variants = [];
      let totalStock = 0;

      for (let j = 0; j < numVariants; j++) {
        const stock = faker.number.int({ min: 0, max: 100 });
        totalStock += stock;
        
        variants.push({
          sku: `SKU-${faker.string.alphanumeric(8).toUpperCase()}`,
          attributes: new Map([
            ["Size", getRandomItem(sizes)],
            ["Color", getRandomItem(colors)]
          ]),
          price: basePrice + faker.number.int({ min: 0, max: 20 }), // Variants might be slightly more expensive
          stock: stock,
          images: [images[0].url]
        });
      }

      let discountPercentage = 0;
      if (item.marketingPrice && item.marketingPrice.discountPercentage) {
        discountPercentage = parseInt(item.marketingPrice.discountPercentage, 10);
      } else {
        discountPercentage = faker.number.int({ min: 0, max: 30 });
      }

      let averageRating = 0;
      if (item.seller && item.seller.feedbackPercentage) {
        averageRating = parseFloat(item.seller.feedbackPercentage) / 20;
        if (averageRating > 5) averageRating = 5;
      } else {
        averageRating = faker.number.float({ min: 3.5, max: 5, fractionDigits: 1 });
      }

      const product = {
        name: item.title.substring(0, 120),
        slug: faker.helpers.slugify(`${item.title.substring(0, 50)} ${faker.string.alphanumeric(4)}`).toLowerCase(),
        description: `Experience the comfort and style of ${item.title}. Available now. ${item.condition ? 'Condition: ' + item.condition : ''}`,
        shortDescription: item.condition || "Excellent condition item.",
        basePrice: basePrice || 50,
        discountPercentage: discountPercentage,
        category: item.categories && item.categories.length > 0 ? item.categories[0].categoryName : "General",
        brand: item.seller ? item.seller.username : "Generic",
        totalStock: totalStock, // Though middleware handles this, we can set it here too
        images: images.slice(0, 5), // Keep max 5 images
        variants: variants,
        specifications: new Map([
          ["Condition", item.condition || "N/A"],
          ["Location", item.itemLocation ? item.itemLocation.country : "N/A"]
        ]),
        tags: item.leafCategoryIds ? item.leafCategoryIds : [],
        averageRating: averageRating,
        numberOfReviews: item.seller && item.seller.feedbackScore ? item.seller.feedbackScore : faker.number.int({ min: 0, max: 500 }),
        isActive: true
      };

      products.push(product);
    } catch (err) {
      console.warn('Skipping item due to error:', err.message);
    }
  });

  return products;
};

const seedDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected!');

    console.log('Clearing existing products...');
    await Product.deleteMany(); // Clear existing products

    console.log(`Generating products from eBay data (${ebayData.length} items)...`);
    const mappedProducts = generateProducts();

    console.log(`Inserting ${mappedProducts.length} products into database...`);
    await Product.insertMany(mappedProducts);

    console.log(`Database successfully seeded with ${mappedProducts.length} products!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
