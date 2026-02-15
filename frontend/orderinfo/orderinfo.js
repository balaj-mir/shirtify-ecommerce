const API_URL = "http://localhost:5000/api";

// Load user orders on page load
document.addEventListener('DOMContentLoaded', async () => {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        alert('Please login first');
        window.location.href = '../login/login.html';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/orders/user/${user.id}`);
        const data = await response.json();

        if (data.success && data.orders.length > 0) {
            // Store orders for use in view function
            localStorage.setItem('userOrders', JSON.stringify(data.orders));
            
            // You can populate the page with fetched orders here
            console.log('Orders loaded:', data.orders);
        }
    } catch (error) {
        console.error('Error loading orders:', error);
    }
});

function viewOrder(orderId) {
    const orders = JSON.parse(localStorage.getItem('userOrders')) || [];
    const order = orders.find(o => o._id === orderId);
    
    if (order) {
        localStorage.setItem('selectedOrder', JSON.stringify(order));
        // You can redirect to an order details page if created
        console.log("Viewing order:", order);
        alert(`Order #${orderId}\nTotal: Rs ${order.totalAmount}\nStatus: ${order.status}`);
    }
}

// Optional: Dynamic badge colors or filtering logic
document.querySelectorAll('.order-card').forEach(card => {
    card.addEventListener('mouseenter', () => {
        card.style.transform = 'scale(1.02)';
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = 'scale(1)';
    });
});