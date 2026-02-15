// Order Tracking JavaScript
const API_URL = 'http://localhost:5000/api';

const statusFlow = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
const statusLabels = {
    'pending': 'Order Placed',
    'confirmed': 'Order Confirmed',
    'processing': 'Processing',
    'shipped': 'Shipped',
    'delivered': 'Delivered',
    'cancelled': 'Cancelled'
};

// Load order details
async function loadOrderDetails() {
    const orderId = localStorage.getItem('viewOrderId');

    if (!orderId) {
        window.location.href = 'orderhistory.html';
        return;
    }

    const loadingEl = document.getElementById('loading');
    const detailsEl = document.getElementById('order-details');
    const timelineEl = document.getElementById('order-timeline');

    try {
        const response = await fetch(`${API_URL}/orders/${orderId}`);
        const data = await response.json();

        loadingEl.classList.add('hidden');

        if (data.success) {
            const order = data.order || data.data;
            renderOrderDetails(order, detailsEl);
            renderTimeline(order, timelineEl);
        } else {
            alert('Order not found');
            window.location.href = 'orderhistory.html';
        }
    } catch (error) {
        console.error('Error loading order:', error);
        loadingEl.classList.add('hidden');
        alert('Failed to load order details');
    }
}

// Render order details
function renderOrderDetails(order, container) {
    const estimatedDelivery = getEstimatedDelivery(order);

    container.innerHTML = `
        <div class="flex justify-between items-start mb-6">
            <div>
                <h2 class="text-2xl font-bold text-gray-900">Order #${order.orderNumber || order._id.slice(-8)}</h2>
                <p class="text-gray-500">Placed on ${new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
            <span class="px-4 py-2 rounded-full font-semibold ${getStatusClass(order.status)}">
                ${capitalizeFirst(order.status)}
            </span>
        </div>

        ${order.status !== 'cancelled' && order.status !== 'delivered' ? `
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p class="text-sm text-blue-800">
                    <i class="fas fa-truck mr-2"></i>
                    Estimated Delivery: <strong>${estimatedDelivery}</strong>
                </p>
            </div>
        ` : ''}

        <div class="border-t border-gray-200 pt-6">
            <h3 class="font-semibold text-lg mb-4">Order Items</h3>
            <div class="space-y-4">
                ${order.items.map(item => `
                    <div class="flex items-center gap-4">
                        <div class="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                            <i class="fas fa-tshirt text-gray-400 text-3xl"></i>
                        </div>
                        <div class="flex-1">
                            <p class="font-medium text-gray-900">${item.productName || 'Product'}</p>
                            <p class="text-sm text-gray-500">Quantity: ${item.quantity} | Size: ${item.size || 'M'} | Color: ${item.color || 'Black'}</p>
                        </div>
                        <p class="font-semibold text-gray-900">Rs ${(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="border-t border-gray-200 pt-6 mt-6">
            <div class="flex justify-between mb-2">
                <span class="text-gray-600">Subtotal</span>
                <span class="font-medium">Rs ${order.totalAmount.toLocaleString()}</span>
            </div>
            <div class="flex justify-between mb-2">
                <span class="text-gray-600">Shipping</span>
                <span class="font-medium">Rs 200</span>
            </div>
            <div class="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                <span>Total</span>
                <span>Rs ${(order.totalAmount + 200).toLocaleString()}</span>
            </div>
        </div>

        ${order.shippingAddress ? `
            <div class="border-t border-gray-200 pt-6 mt-6">
                <h3 class="font-semibold text-lg mb-2">Shipping Address</h3>
                <p class="text-gray-700">${order.shippingAddress.fullName || order.shippingAddress.name || ''}</p>
                <p class="text-gray-600">${order.shippingAddress.address || ''}</p>
                <p class="text-gray-600">${order.shippingAddress.city || ''}, ${order.shippingAddress.postalCode || ''}</p>
                <p class="text-gray-600">${order.shippingAddress.phoneNumber || order.shippingAddress.phone || ''}</p>
            </div>
        ` : ''}
    `;
}

// Render timeline
function renderTimeline(order, container) {
    const currentStatus = order.status;
    const currentIndex = statusFlow.indexOf(currentStatus);

    if (currentStatus === 'cancelled') {
        container.innerHTML = `
            <div class="timeline-item completed">
                <div class="pl-4">
                    <p class="font-semibold text-gray-900">Order Cancelled</p>
                    <p class="text-sm text-gray-500">${new Date(order.updatedAt).toLocaleString()}</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = statusFlow.map((status, index) => {
        const isCompleted = index < currentIndex;
        const isActive = index === currentIndex;
        const statusClass = isCompleted ? 'completed' : (isActive ? 'active' : '');

        return `
            <div class="timeline-item ${statusClass}">
                <div class="pl-4">
                    <p class="font-semibold ${isCompleted || isActive ? 'text-gray-900' : 'text-gray-400'}">
                        ${statusLabels[status]}
                    </p>
                    ${isCompleted || isActive ? `
                        <p class="text-sm text-gray-500">${getStatusDate(order, status)}</p>
                    ` : `
                        <p class="text-sm text-gray-400">Pending</p>
                    `}
                </div>
            </div>
        `;
    }).join('');
}

// Get status class
function getStatusClass(status) {
    const classes = {
        'pending': 'bg-yellow-100 text-yellow-800',
        'confirmed': 'bg-blue-100 text-blue-800',
        'processing': 'bg-indigo-100 text-indigo-800',
        'shipped': 'bg-purple-100 text-purple-800',
        'delivered': 'bg-green-100 text-green-800',
        'cancelled': 'bg-red-100 text-red-800'
    };
    return classes[status] || 'bg-gray-100 text-gray-800';
}

// Get estimated delivery
function getEstimatedDelivery(order) {
    const orderDate = new Date(order.createdAt);
    const deliveryDate = new Date(orderDate);

    if (order.status === 'shipped') {
        deliveryDate.setDate(deliveryDate.getDate() + 3);
    } else {
        deliveryDate.setDate(deliveryDate.getDate() + 7);
    }

    return deliveryDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

// Get status date
function getStatusDate(order, status) {
    if (status === 'pending' || status === 'confirmed') {
        return new Date(order.createdAt).toLocaleString();
    }
    return new Date(order.updatedAt).toLocaleString();
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Initialize
document.addEventListener('DOMContentLoaded', loadOrderDetails);
