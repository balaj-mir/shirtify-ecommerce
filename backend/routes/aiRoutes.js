const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * @route   POST /api/ai/try-on
 * @desc    AI Virtual Try-On using Gemini Vision
 * @access  Public
 */
router.post('/try-on', async (req, res) => {
    try {
        const { userPhoto, designImage, productType } = req.body;

        // Validation
        if (!userPhoto || !designImage) {
            return res.status(400).json({
                success: false,
                message: 'User photo and design image are required'
            });
        }

        // Get Gemini Vision model
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

        // Prepare prompt for virtual try-on
        const prompt = `You are an AI fashion assistant. Analyze this user's photo and the t-shirt design provided. 
        Describe how the t-shirt design would look on the user, considering:
        - Body proportions and fit
        - Color compatibility with skin tone
        - Style recommendations
        - Overall aesthetic appeal
        
        Provide a detailed, helpful description in 2-3 sentences.`;

        // Convert base64 images to proper format for Gemini
        const userImagePart = {
            inlineData: {
                data: userPhoto.split(',')[1], // Remove data:image/jpeg;base64, prefix
                mimeType: 'image/jpeg'
            }
        };

        const designImagePart = {
            inlineData: {
                data: designImage.split(',')[1],
                mimeType: 'image/jpeg'
            }
        };

        // Generate content with both images
        const result = await model.generateContent([
            prompt,
            userImagePart,
            designImagePart
        ]);

        const response = await result.response;
        const description = response.text();

        res.json({
            success: true,
            result: {
                description,
                recommendation: description,
                // Return the user photo as the "result" image for now
                // In a production app, you would use a proper image generation model
                resultImage: userPhoto
            }
        });

    } catch (error) {
        console.error('AI Try-On error:', error);
        res.status(500).json({
            success: false,
            message: 'AI processing failed. Please try again.',
            error: error.message
        });
    }
});

module.exports = router;
