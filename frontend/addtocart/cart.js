// Shopping Cart JavaScript
const SHIPPING_COST = 200;
const TAX_RATE = 0.05;

// Load cart from localStorage
function loadCart() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    return cartItems;
}

// Save cart to localStorage
function saveCart(cartItems) {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
    updateCartCount();
}

// Update cart count in header
function updateCartCount() {
    const cartItems = loadCart();
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    // Update cart badge if it exists
    const cartBadge = document.querySelector('.cart-count');
    if (cartBadge) {
        cartBadge.textContent = totalItems;
        cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
    } else {
        // If badge doesn't exist yet, try again after a short delay
        setTimeout(() => {
            const badge = document.querySelector('.cart-count');
            if (badge) {
                badge.textContent = totalItems;
                badge.style.display = totalItems > 0 ? 'flex' : 'none';
            }
        }, 100);
    }

    // Dispatch event for other listeners
    window.dispatchEvent(new Event('cartUpdated'));
}

// Render cart items
function renderCart() {
    const cartItems = loadCart();
    const container = document.getElementById('cart-items-container');
    const emptyCart = document.getElementById('empty-cart');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (cartItems.length === 0) {
        container.innerHTML = '';
        emptyCart.classList.remove('hidden');
        checkoutBtn.disabled = true;
        updateOrderSummary(0, 0, 0);
        return;
    }

    emptyCart.classList.add('hidden');
    checkoutBtn.disabled = false;

    container.innerHTML = cartItems.map((item, index) => {
        // Handle image paths - if it starts with ../ it's already relative, otherwise add ../
        const imagePath = item.image ? (item.image.startsWith('../') || item.image.startsWith('http') ? item.image : `../${item.image}`) : '../shopscreen/cotton t-shirt.jpg';

        return `
        <div class="cart-item flex gap-4 items-start">
            <img src="${imagePath}" 
                 alt="${item.productName}" 
                 class="cart-item-image">
            
            <div class="flex-1">
                <div class="flex items-center gap-2">
                    <h3 class="text-lg font-semibold text-gray-900">${item.productName}</h3>
                    ${item.isCustom ? '<span class="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Custom</span>' : ''}
                </div>
                <p class="text-gray-600 text-sm mt-1">
                    Size: ${item.size || (item.isCustom ? 'Universal' : 'M')} | Color: ${item.color || (item.isCustom ? 'Custom Print' : 'Black')}
                </p>
                <p class="text-blue-600 font-semibold mt-2">Rs ${item.price.toLocaleString()}</p>
                
                <!-- Quantity Controls -->
                <div class="quantity-controls mt-3">
                    <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">
                        <i class="fas fa-minus text-xs"></i>
                    </button>
                    <input type="number" 
                           value="${item.quantity}" 
                           min="1" 
                           max="10" 
                           class="quantity-input" 
                           onchange="setQuantity(${index}, this.value)"
                           readonly>
                    <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">
                        <i class="fas fa-plus text-xs"></i>
                    </button>
                </div>
            </div>

            <div class="text-right">
                <p class="text-lg font-bold text-gray-900">
                    Rs ${(item.price * item.quantity).toLocaleString()}
                </p>
                <button class="remove-btn mt-2" onclick="removeItem(${index})">
                    <i class="fas fa-trash"></i> Remove
                </button>
            </div>
        </div>
    `;
    }).join('');

    calculateTotals();
}

// Update quantity
function updateQuantity(index, change) {
    const cartItems = loadCart();
    const newQuantity = cartItems[index].quantity + change;

    if (newQuantity >= 1 && newQuantity <= 10) {
        cartItems[index].quantity = newQuantity;
        saveCart(cartItems);
        renderCart();
    }
}

// Set quantity directly
function setQuantity(index, value) {
    const cartItems = loadCart();
    const newQuantity = parseInt(value);

    if (newQuantity >= 1 && newQuantity <= 10) {
        cartItems[index].quantity = newQuantity;
        saveCart(cartItems);
        renderCart();
    }
}

// Remove item from cart
function removeItem(index) {
    if (confirm('Remove this item from cart?')) {
        const cartItems = loadCart();
        cartItems.splice(index, 1);
        saveCart(cartItems);
        renderCart();
    }
}

// Calculate totals
function calculateTotals() {
    const cartItems = loadCart();

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = cartItems.length > 0 ? SHIPPING_COST : 0;
    const tax = subtotal * TAX_RATE;
    const total = subtotal + shipping + tax;

    updateOrderSummary(cartItems.length, subtotal, shipping, tax, total);
}

// Update order summary
function updateOrderSummary(itemCount, subtotal, shipping, tax, total) {
    document.getElementById('total-items').textContent = itemCount;
    document.getElementById('subtotal').textContent = `Rs ${Math.round(subtotal).toLocaleString()}`;
    document.getElementById('shipping').textContent = shipping > 0 ? `Rs ${shipping}` : 'Free';
    document.getElementById('tax').textContent = `Rs ${Math.round(tax).toLocaleString()}`;
    document.getElementById('total').textContent = `Rs ${Math.round(total).toLocaleString()}`;
}

// Proceed to checkout
document.getElementById('checkout-btn')?.addEventListener('click', () => {
    const cartItems = loadCart();

    if (cartItems.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    // Check if user is logged in
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        alert('Please login to proceed to checkout');
        window.location.href = '../login/login.html';
        return;
    }

    // Redirect to checkout
    window.location.href = '../pco/pco.html';
});

// Initialize cart on page load
document.addEventListener('DOMContentLoaded', () => {
    renderCart();
    updateCartCount();
});
