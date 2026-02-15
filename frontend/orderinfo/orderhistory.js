// Order History JavaScript
const API_URL = 'http://localhost:5000/api';

// Load user orders
async function loadOrders() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        window.location.href = '../login/login.html';
        return;
    }

    const loadingEl = document.getElementById('loading-orders');
    const containerEl = document.getElementById('orders-container');
    const emptyEl = document.getElementById('empty-orders');

    try {
        const response = await fetch(`${API_URL}/orders/user/${user._id}`);
        const data = await response.json();

        loadingEl.classList.add('hidden');

        if (data.success && data.orders && data.orders.length > 0) {
            renderOrders(data.orders);
            emptyEl.classList.add('hidden');
            containerEl.classList.remove('hidden');
        } else {
            emptyEl.classList.remove('hidden');
            containerEl.classList.add('hidden');
        }
    } catch (error) {
        console.error('Error loading orders:', error);
        loadingEl.classList.add('hidden');
        emptyEl.classList.remove('hidden');
    }
}

// Render orders
function renderOrders(orders) {
    const container = document.getElementById('orders-container');

    container.innerHTML = orders.map(order => `
        <div class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="text-lg font-semibold text-gray-900">Order #${order.orderNumber || order._id.slice(-8)}</h3>
                    <p class="text-sm text-gray-500">Placed on ${new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <span class="status-badge status-${order.status}">${capitalizeFirst(order.status)}</span>
            </div>

            <div class="border-t border-gray-200 pt-4 mb-4">
                <div class="space-y-2">
                    ${order.items.slice(0, 2).map(item => `
                        <div class="flex items-center gap-3">
                            <div class="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                                <i class="fas fa-tshirt text-gray-400 text-2xl"></i>
                            </div>
                            <div class="flex-1">
                                <p class="font-medium text-gray-900">${item.productName || 'Product'}</p>
                                <p class="text-sm text-gray-500">Qty: ${item.quantity} | Size: ${item.size || 'M'}</p>
                            </div>
                            <p class="font-semibold text-gray-900">Rs ${(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                    `).join('')}
                    ${order.items.length > 2 ? `<p class="text-sm text-gray-500 pl-20">+${order.items.length - 2} more items</p>` : ''}
                </div>
            </div>

            <div class="flex justify-between items-center border-t border-gray-200 pt-4">
                <div>
                    <p class="text-sm text-gray-500">Total Amount</p>
                    <p class="text-xl font-bold text-gray-900">Rs ${order.totalAmount.toLocaleString()}</p>
                </div>
                <div class="flex gap-2">
                    <button onclick="viewOrderDetails('${order._id}')" class="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                        View Details
                    </button>
                    ${order.status === 'delivered' ? `
                        <button onclick="reorder('${order._id}')" class="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition">
                            Reorder
                        </button>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// View order details
function viewOrderDetails(orderId) {
    localStorage.setItem('viewOrderId', orderId);
    window.location.href = 'ordertracking.html';
}

// Reorder
function reorder(orderId) {
    // Find the order
    const user = JSON.parse(localStorage.getItem('user'));

    fetch(`${API_URL}/orders/${orderId}`)
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                const order = data.order || data.data;

                // Add items to cart
                const cartItems = order.items.map(item => ({
                    productId: item.product || item.productId,
                    productName: item.productName,
                    price: item.price,
                    quantity: item.quantity,
                    size: item.size,
                    color: item.color || 'Black',
                    image: item.image || ''
                }));

                localStorage.setItem('cartItems', JSON.stringify(cartItems));

                alert('Items added to cart!');
                window.location.href = '../addtocart/cart.html';
            }
        })
        .catch(error => {
            console.error('Error reordering:', error);
            alert('Failed to reorder. Please try again.');
        });
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Initialize
document.addEventListener('DOMContentLoaded', loadOrders);
