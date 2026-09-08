import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { faker } from '@faker-js/faker';
import { Product } from '../models/product.model.js';

dotenv.config();

// Handpicked highly realistic Unsplash images for fashion
const fashionImages = [
  'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80', // Shirts
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', // T-Shirt
  'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80', // Dress
  'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&w=800&q=80', // Suit
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80', // Leather Jacket
  'https://images.unsplash.com/photo-1434389678278-dfa4cb5632eb?auto=format&fit=crop&w=800&q=80', // Winter Coat
  'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80', // Jeans
  'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80', // Denim Jacket
  'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80', // Sweater
  'https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?auto=format&fit=crop&w=800&q=80', // Shoes
  'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80', // Bicycle/Trendy
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80'  // Fashion Model Shopping
];

const categories = ["Men's Clothing", "Women's Clothing", "Accessories", "Footwear", "Outerwear"];
const brands = ["Zara", "H&M", "Nike", "Adidas", "Gucci", "Prada", "Levi's", "Puma", "Uniqlo", "Under Armour"];
const sizes = ["S", "M", "L", "XL"];
const colors = ["Black", "White", "Navy", "Red", "Grey", "Olive"];

const getRandomItem = (array) => array[Math.floor(Math.random() * array.length)];

const generateProducts = (num) => {
  const products = [];

  for (let i = 0; i < num; i++) {
    const name = faker.commerce.productName();
    const basePrice = parseFloat(faker.commerce.price({ min: 10, max: 500, dec: 2 }));
    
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
        images: [getRandomItem(fashionImages)]
      });
    }

    const product = {
      name: `Premium ${name}`,
      slug: faker.helpers.slugify(`Premium ${name} ${faker.string.alphanumeric(4)}`).toLowerCase(),
      description: faker.commerce.productDescription() + " " + faker.lorem.paragraphs(2),
      shortDescription: faker.commerce.productDescription(),
      basePrice: basePrice,
      discountPercentage: faker.number.int({ min: 0, max: 30 }),
      category: getRandomItem(categories),
      brand: getRandomItem(brands),
      totalStock: totalStock, // Though middleware handles this, we can set it here too
      images: [
        { url: getRandomItem(fashionImages), altText: "Front View" },
        { url: getRandomItem(fashionImages), altText: "Side View" }
      ],
      variants: variants,
      specifications: new Map([
        ["Material", faker.commerce.productMaterial()],
        ["Care", "Machine Wash Cold"],
        ["Fit", "Regular Fit"]
      ]),
      tags: [faker.commerce.productAdjective(), "Fashion", "Trending"],
      averageRating: faker.number.float({ min: 1, max: 5, fractionDigits: 1 }),
      numberOfReviews: faker.number.int({ min: 0, max: 500 }),
      isActive: true
    };

    products.push(product);
  }

  return products;
};

const seedDB = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected!');

    console.log('Clearing existing products...');
    await Product.deleteMany(); // Clear existing products

    console.log('Generating 50 realistic fashion products...');
    const fakeProducts = generateProducts(50);

    console.log('Inserting products into database...');
    await Product.insertMany(fakeProducts);

    console.log('Database successfully seeded with 50 products!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
