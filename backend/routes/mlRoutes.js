const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const Order = require('../models/Order');

// Path to Python ML service
const ML_SERVICE_PATH = path.join(__dirname, '..', 'ml_service');
const PYTHON_EXECUTABLE = process.platform === 'win32' ? 'python' : 'python3';

/**
 * Helper function to call Python ML service
 */
const callPythonService = (endpoint, data = null) => {
    return new Promise((resolve, reject) => {
        const pythonProcess = spawn(PYTHON_EXECUTABLE, [
            '-c',
            `
import sys
import json
import requests

try:
    response = requests.${data ? 'post' : 'get'}(
        'http://localhost:5001${endpoint}',
        ${data ? `json=${JSON.stringify(data)}` : ''}
    )
    print(json.dumps(response.json()))
    sys.exit(0)
except Exception as e:
    print(json.dumps({'success': False, 'error': str(e)}), file=sys.stderr)
    sys.exit(1)
            `.trim()
        ]);

        let stdout = '';
        let stderr = '';

        pythonProcess.stdout.on('data', (data) => {
            stdout += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            stderr += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code === 0 && stdout) {
                try {
                    const result = JSON.parse(stdout);
                    resolve(result);
                } catch (e) {
                    reject(new Error(`Failed to parse Python response: ${e.message}`));
                }
            } else {
                reject(new Error(stderr || `Python process exited with code ${code}`));
            }
        });

        pythonProcess.on('error', (error) => {
            reject(new Error(`Failed to start Python process: ${error.message}`));
        });
    });
};

/**
 * @route   GET /api/ml/health
 * @desc    Check if ML service is running
 * @access  Public
 */
router.get('/health', async (req, res) => {
    try {
        const result = await callPythonService('/health');
        res.json(result);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'ML service is not running. Please start it with: python backend/ml_service/app.py',
            details: error.message
        });
    }
});

/**
 * @route   POST /api/ml/train
 * @desc    Train ML model with historical data from MongoDB
 * @access  Admin
 */
router.post('/train', async (req, res) => {
    try {
        // Fetch historical orders from MongoDB
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const orders = await Order.find({
            createdAt: { $gte: sixMonthsAgo },
            status: { $in: ['pending', 'confirmed', 'shipped', 'delivered'] }
        }).select('createdAt totalAmount').sort({ createdAt: 1 });

        if (orders.length < 10) {
            return res.status(400).json({
                success: false,
                message: 'Not enough historical data to train model',
                ordersFound: orders.length,
                minimumRequired: 10,
                suggestion: 'Run seed_orders.js to generate sample data'
            });
        }

        // Format data for Python service
        const historicalData = orders.map(order => ({
            date: order.createdAt.toISOString(),
            totalAmount: order.totalAmount
        }));

        // Call Python training endpoint
        const result = await callPythonService('/train', { historical_data: historicalData });

        res.json({
            success: true,
            message: 'Model trained successfully',
            ordersUsed: orders.length,
            ...result
        });

    } catch (error) {
        console.error('ML training error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to train ML model',
            details: error.message
        });
    }
});

/**
 * @route   GET /api/ml/predict
 * @desc    Get sales predictions for next N days
 * @access  Public
 */
router.get('/predict', async (req, res) => {
    try {
        const daysAhead = parseInt(req.query.days) || 30;

        if (daysAhead < 1 || daysAhead > 365) {
            return res.status(400).json({
                success: false,
                error: 'days parameter must be between 1 and 365'
            });
        }

        // Call Python prediction endpoint
        const result = await callPythonService('/predict', { days_ahead: daysAhead });

        res.json(result);

    } catch (error) {
        console.error('ML prediction error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to get predictions',
            details: error.message,
            suggestion: 'Make sure ML service is running and model is trained'
        });
    }
});

/**
 * @route   GET /api/ml/model-info
 * @desc    Get information about current ML model
 * @access  Public
 */
router.get('/model-info', async (req, res) => {
    try {
        const result = await callPythonService('/model-info');
        res.json(result);
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'Failed to get model info',
            details: error.message
        });
    }
});

module.exports = router;
