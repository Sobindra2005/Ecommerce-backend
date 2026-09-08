import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

const checkHealth = asyncHandler(async (req, res) => {
    // Example of async handler usage
    return res
        .status(200)
        .json(new ApiResponse(200, { status: "OK" }, "Health check passed"));
});

export { checkHealth };
