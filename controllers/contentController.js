import {asyncHandler} from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import HomeContent from '../models/homeContent.model.js';

/**
 * @desc    Get the home page content configuration
 * @route   GET /api/v1/content/home
 * @access  Public
 */
export const getHomeContent = asyncHandler(async (req, res) => {
    // We expect only one singleton document for home content
    let content = await HomeContent.findOne().lean();

    if (!content) {
        // If it doesn't exist, return empty arrays to avoid frontend errors
        content = {
            heroSlides: [],
            events: []
        };
    } else {
        // Filter out inactive slides/events and sort by order
        if (content.heroSlides) {
            content.heroSlides = content.heroSlides
                .filter(slide => slide.isActive)
                .sort((a, b) => a.order - b.order);
        }
        if (content.events) {
            content.events = content.events
                .filter(event => event.isActive)
                .sort((a, b) => a.order - b.order);
        }
    }

    return res.status(200).json(
        new ApiResponse(200, content, "Home content fetched successfully")
    );
});
