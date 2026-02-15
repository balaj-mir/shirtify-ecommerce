const express = require('express');
const Design = require('../models/Design');
const router = express.Router();

// @route   POST /api/designs
// @desc    Save a new design
// @access  Public (Should be protected in production)
router.post('/', async (req, res) => {
    try {
        const { userId, name, canvasData, previewImage, baseProduct, price } = req.body;

        if (!userId || !name || !canvasData || !previewImage) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const design = new Design({
            user: userId,
            name,
            canvasData,
            previewImage,
            baseProduct,
            price
        });

        await design.save();

        res.status(201).json({
            success: true,
            message: 'Design saved successfully',
            design
        });
    } catch (error) {
        console.error('Save design error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while saving design'
        });
    }
});

// @route   GET /api/designs/user/:userId
// @desc    Get all designs for a user
// @access  Public
router.get('/user/:userId', async (req, res) => {
    try {
        const designs = await Design.find({ user: req.params.userId }).sort({ updatedAt: -1 });

        res.json({
            success: true,
            count: designs.length,
            designs
        });
    } catch (error) {
        console.error('Get designs error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   GET /api/designs/:id
// @desc    Get single design by ID
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const design = await Design.findById(req.params.id);

        if (!design) {
            return res.status(404).json({
                success: false,
                message: 'Design not found'
            });
        }

        res.json({
            success: true,
            design
        });
    } catch (error) {
        console.error('Get design error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

// @route   DELETE /api/designs/:id
// @desc    Delete a design
// @access  Public
router.delete('/:id', async (req, res) => {
    try {
        const design = await Design.findByIdAndDelete(req.params.id);

        if (!design) {
            return res.status(404).json({
                success: false,
                message: 'Design not found'
            });
        }

        res.json({
            success: true,
            message: 'Design deleted successfully'
        });
    } catch (error) {
        console.error('Delete design error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
});

module.exports = router;
