const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
exports.getAllOrders = async (req, res, next) => {
    try {
        const { status, startDate, endDate, sort } = req.query;

        // Build query
        let query = {};

        if (status) {
            query.status = status;
        }

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        // Execute query
        let ordersQuery = Order.find(query).populate('products.product', 'name image');

        // Sorting
        if (sort) {
            const sortBy = sort.split(',').join(' ');
            ordersQuery = ordersQuery.sort(sortBy);
        } else {
            ordersQuery = ordersQuery.sort('-createdAt');
        }

        const orders = await ordersQuery;

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single order
// @route   GET /api/orders/:id
// @access  Private/Admin
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id).populate('products.product');

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found',
            });
        }

        res.status(200).json({
            success: true,
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Public
exports.createOrder = async (req, res, next) => {
    try {
        const { products } = req.body;

        // Validate products and update stock
        for (let item of products) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(404).json({
                    success: false,
                    error: `Product with ID ${item.product} not found`,
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    success: false,
                    error: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
                });
            }

            // Add product details to order item
            item.name = product.name;
            item.price = product.price;

            // Update product stock and sales
            product.stock -= item.quantity;
            product.sales += item.quantity;
            await product.save();
        }

        const order = await Order.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Order created successfully',
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private/Admin
exports.updateOrder = async (req, res, next) => {
    try {
        let order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found',
            });
        }

        // Check if status is changing
        const statusChanged = req.body.status && req.body.status !== order.status;

        order = await Order.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        // EMAIL SIMULATION
        if (statusChanged) {
            // In a real app, we would populate 'user' to get the email address
            // const user = await User.findById(order.user);
            // const userEmail = user ? user.email : 'customer@example.com'; 

            console.log(`\n📧 [EMAIL SENT]: Order Status Update`);
            console.log(`To: Customer (via Order #${order.orderNumber})`);
            console.log(`Subject: Update on your Order #${order.orderNumber}`);
            console.log(`Body: Your order status has been updated to "${order.status}".`);
            console.log(`---------------------------------------------------\n`);
        }

        res.status(200).json({
            success: true,
            message: 'Order updated successfully',
            data: order,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private/Admin
exports.deleteOrder = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                success: false,
                error: 'Order not found',
            });
        }

        // Restore product stock if order is cancelled
        if (order.status !== 'delivered') {
            for (let item of order.products) {
                const product = await Product.findById(item.product);
                if (product) {
                    product.stock += item.quantity;
                    product.sales -= item.quantity;
                    await product.save();
                }
            }
        }

        await order.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Order deleted successfully',
            data: {},
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get order statistics
// @route   GET /api/orders/stats
// @access  Private/Admin
exports.getOrderStats = async (req, res, next) => {
    try {
        const totalOrders = await Order.countDocuments();
        const pendingOrders = await Order.countDocuments({ status: 'pending' });
        const completedOrders = await Order.countDocuments({ status: 'delivered' });
        const cancelledOrders = await Order.countDocuments({ status: 'cancelled' });

        const totalRevenue = await Order.aggregate([
            { $match: { status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]);

        const recentOrders = await Order.find()
            .sort('-createdAt')
            .limit(10)
            .populate('products.product', 'name');

        res.status(200).json({
            success: true,
            data: {
                totalOrders,
                orderStatus: {
                    pending: pendingOrders,
                    completed: completedOrders,
                    cancelled: cancelledOrders,
                },
                totalRevenue: totalRevenue[0]?.total || 0,
                recentOrders,
            },
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get sales analytics (monthly + product breakdown)
// @route   GET /api/orders/analytics
// @access  Private/Admin
exports.getSalesAnalytics = async (req, res, next) => {
    try {
        const { period = 12 } = req.query; // Default to last 12 months

        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - period);

        // 1. Timeline Analytics (Monthly)
        const timelineData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                    status: { $ne: 'cancelled' }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: '$createdAt' },
                        year: { $year: '$createdAt' }
                    },
                    totalRevenue: { $sum: '$totalPrice' },
                    totalOrders: { $sum: 1 },
                    totalUnits: { $sum: { $sum: "$products.quantity" } }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            }
        ]);

        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const formattedTimeline = timelineData.map(item => ({
            date: `${monthNames[item._id.month - 1]} ${item._id.year}`,
            revenue: item.totalRevenue,
            units: item.totalUnits,
            orders: item.totalOrders
        }));

        // 2. Product Breakdown (Overall for the period)
        const productData = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate },
                    status: { $ne: 'cancelled' }
                }
            },
            { $unwind: '$products' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'products.product',
                    foreignField: '_id',
                    as: 'productInfo'
                }
            },
            { $unwind: { path: '$productInfo', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: {
                        name: '$products.name',
                        // If productInfo is null (deleted product), fallback to 'Uncategorized'
                        category: { $ifNull: ['$productInfo.category', 'Uncategorized'] },
                        size: { $ifNull: ['$products.size', 'One Size'] },
                        color: { $ifNull: ['$products.color', 'Standard'] }
                    },
                    units: { $sum: '$products.quantity' },
                    revenue: { $sum: { $multiply: ['$products.price', '$products.quantity'] } }
                }
            },
            { $sort: { units: -1 } },
            { $limit: 20 }
        ]);

        const formattedProducts = productData.map(item => ({
            name: item._id.name,
            category: item._id.category,
            size: item._id.size,
            color: item._id.color,
            units: item.units,
            revenue: item.revenue,
            trend: '+5%' // Placeholder as trend calc is complex
        }));

        res.status(200).json({
            success: true,
            data: {
                timeline: formattedTimeline,
                products: formattedProducts
            }
        });
    } catch (error) {
        next(error);
    }
};
