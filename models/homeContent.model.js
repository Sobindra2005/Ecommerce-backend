import mongoose from 'mongoose';

const heroSlideSchema = new mongoose.Schema({
  image: { type: String, required: true },
  tagline: { type: String, required: true },
  title: { type: String, required: true }, // supports \n for newlines
  description: { type: String, required: true },
  handwritten: { type: String, required: true }, // supports \n for newlines
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
});

const eventBannerSchema = new mongoose.Schema({
  type: { type: String, enum: ['clearance', 'collection'], required: true }, // To dictate layout styles in UI
  tagline: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  buttonText: { type: String, default: 'Shop Now' },
  buttonLink: { type: String, default: '/' },
  image: { type: String, required: true },
  badgePrimaryText: { type: String }, // e.g., "70%"
  badgeSecondaryText: { type: String }, // e.g., "Up To"
  badgeTertiaryText: { type: String }, // e.g., "Off"
  isActive: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
});

const homeContentSchema = new mongoose.Schema({
  heroSlides: [heroSlideSchema],
  events: [eventBannerSchema]
}, { timestamps: true });

const HomeContent = mongoose.model('HomeContent', homeContentSchema);

export default HomeContent;
