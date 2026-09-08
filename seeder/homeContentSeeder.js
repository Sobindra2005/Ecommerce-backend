import mongoose from 'mongoose';
import dotenv from 'dotenv';
import HomeContent from '../models/homeContent.model.js';
import connectDB from '../config/db.js';

dotenv.config();

const HERO_SLIDES = [
  {
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=1200",
    tagline: "New Arrivals",
    title: "Autumn\nCollection '26",
    description: "Elevate your everyday wardrobe with timeless pieces, made for the season.",
    handwritten: "Style\nfor a new\nseason",
    order: 1
  },
  {
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80&w=1200",
    tagline: "Exclusive",
    title: "Winter\nEssentials",
    description: "Stay warm and stylish with our curated winter collection.",
    handwritten: "Cozy\nup this\nwinter",
    order: 2
  },
  {
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=1200",
    tagline: "Trending",
    title: "Streetwear\nVibes",
    description: "Discover the latest trends in urban fashion.",
    handwritten: "Own\nthe\nstreets",
    order: 3
  },
  {
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&q=80&w=1200",
    tagline: "Clearance",
    title: "End of\nSeason Sale",
    description: "Up to 70% off on selected items. Shop before it's gone.",
    handwritten: "Don't\nmiss\nout",
    order: 4
  }
];

const EVENTS = [
  {
    type: 'clearance',
    tagline: "Limited Time",
    title: "End of Season\nClearance Sale",
    description: "Up to 70% off on selected items. Don't miss your chance to own your favorites.",
    buttonText: "Shop Now",
    buttonLink: "/search",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&q=80&w=800",
    badgePrimaryText: "70%",
    badgeSecondaryText: "Up To",
    badgeTertiaryText: "Off",
    order: 1
  },
  {
    type: 'collection',
    tagline: "New Arrivals",
    title: "Autumn\nCollection '26",
    description: "Elevate your everyday wardrobe with timeless pieces.",
    buttonText: "Shop Now",
    buttonLink: "/search",
    image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&q=80&w=800",
    order: 2
  }
];

const seedHomeContent = async () => {
    try {
        await connectDB();

        console.log('Destroying existing home content...');
        await HomeContent.deleteMany();

        console.log('Seeding new home content...');
        await HomeContent.create({
            heroSlides: HERO_SLIDES,
            events: EVENTS
        });

        console.log('Data Imported successfully');
        process.exit();
    } catch (error) {
        console.error('Error with data import:', error);
        process.exit(1);
    }
};

seedHomeContent();
