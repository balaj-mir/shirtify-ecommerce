const cartData = [
    { id: 1, name: "Classic Cotton Tee", price: 2500, qty: 1, img: "cotton 2.jpg" },
    { id: 2, name: "Vintage Graphic Shirt", price: 2900, qty: 1, img: "v2.jpg" }
];

const shippingFee = 100;

function renderCart() {
    const cartList = document.getElementById('cart-list');
    cartList.innerHTML = cartData.map(item => `
        <div class="cart-item">
            <img src="${item.img}" alt="${item.name}">
            <div class="item-details">
                <h4>${item.name}</h4>
                <p>RS ${item.price.toFixed(2)}</p>
            </div>
            <div class="quantity-controls">
                <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
                <span>${item.qty}</span>
                <button class="qty-btn" onclick="updateQty(${item.id}, -1)">-</button>
            </div>
        </div>
    `).join('');
    
    updateTotals();
}

function updateQty(id, change) {
    const item = cartData.find(p => p.id === id);
    if (item) {
        item.qty += change;
        if (item.qty < 1) item.qty = 1; // Prevent negative quantity
        renderCart();
    }
}

function updateTotals() {
    const subtotal = cartData.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const total = subtotal + shippingFee;

    document.getElementById('subtotal').innerText = `RS ${subtotal.toFixed(2)}`;
    document.getElementById('grand-total').innerText = `RS ${total.toFixed(2)}`;
}

// Initial Load
renderCart();