// Cart price calculation utility
// Prevents client-side price manipulation

const SHIPPING_COST = 200;
const TAX_RATE = 0.05;

/**
 * Calculate cart totals on the backend
 * @param {Array} items - Array of cart items with productId, quantity
 * @param {Object} Product - Mongoose Product model
 * @returns {Object} - { subtotal, shipping, tax, total, itemsTotal }
 */
const calculateCartPrices = async (items, Product) => {
    if (!items || items.length === 0) {
        return {
            subtotal: 0,
            shipping: 0,
            tax: 0,
            total: 0,
            itemsTotal: 0
        };
    }

    let subtotal = 0;

    // Calculate subtotal by fetching actual prices from database
    for (const item of items) {
        const product = await Product.findById(item.productId);

        if (!product) {
            throw new Error(`Product not found: ${item.productId}`);
        }

        // Use database price, not client-provided price
        const itemTotal = product.price * item.quantity;
        subtotal += itemTotal;
    }

    const shipping = items.length > 0 ? SHIPPING_COST : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    return {
        subtotal: Math.round(subtotal),
        shipping,
        tax: Math.round(tax),
        total: Math.round(total),
        itemsTotal: items.reduce((sum, item) => sum + item.quantity, 0)
    };
};

/**
 * Validate cart items against database
 * @param {Array} items - Cart items
 * @param {Object} Product - Mongoose Product model
 * @returns {Object} - { valid, errors, validatedItems }
 */
const validateCartItems = async (items, Product) => {
    const errors = [];
    const validatedItems = [];

    for (const item of items) {
        const product = await Product.findById(item.productId);

        if (!product) {
            errors.push(`Product not found: ${item.productName || item.productId}`);
            continue;
        }

        if (product.stock < item.quantity) {
            errors.push(`Insufficient stock for ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`);
            continue;
        }

        validatedItems.push({
            productId: product._id,
            productName: product.name,
            price: product.price, // Use database price
            quantity: item.quantity,
            size: item.size,
            color: item.color,
            design: item.design,
            isCustom: item.isCustom || false
        });
    }

    return {
        valid: errors.length === 0,
        errors,
        validatedItems
    };
};

module.exports = {
    calculateCartPrices,
    validateCartItems,
    SHIPPING_COST,
    TAX_RATE
};
