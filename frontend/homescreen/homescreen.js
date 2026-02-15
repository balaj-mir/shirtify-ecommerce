const API_URL = 'http://localhost:5000/api';
let selectedProduct = {};

// Load featured products on home screen
async function loadHomeProducts() {
  const productGrid = document.querySelector('.product-grid');
  if (!productGrid) return;

  try {
    const response = await fetch(`${API_URL}/products`);
    const data = await response.json();

    if (data.success && data.data) {
      // Show only featured products or first 4
      const featuredProducts = data.data.filter(p => p.featured).slice(0, 4);
      const productsToShow = featuredProducts.length > 0 ? featuredProducts : data.data.slice(0, 4);

      productGrid.innerHTML = productsToShow.map(product => `
                <div class="group product-card" 
                     data-id="${product._id}" 
                     data-name="${product.name}" 
                     data-price="${product.price}"
                     data-desc="${product.description || ''}" 
                     data-img="${product.image}">
                    <div class="product-img-container">
                        <img src="../${product.image}" alt="${product.name}">
                    </div>
                    <h4 class="product-title">${product.name}</h4>
                    <div class="swatches">
                        ${(product.colors || ['black', 'white']).map(color => `
                            <div class="swatch bg-${color.toLowerCase()}" onclick="selectSwatch(this)"></div>
                        `).join('')}
                    </div>
                    <div class="product-footer">
                        <span class="price">Rs ${product.price}</span>
                        <button class="add-btn" type="button">
                            <i class="fas fa-shopping-cart"></i> Add
                        </button>
                    </div>
                </div>
            `).join('');

      // Re-attach event listeners
      attachEventListeners();
    }
  } catch (error) {
    console.error('Error loading products for homescreen:', error);
  }
}

function attachEventListeners() {
  const modal = document.getElementById("product-modal");

  document.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const card = e.target.closest(".product-card");
      if (!card) return;

      selectedProduct = {
        id: card.dataset.id,
        name: card.dataset.name,
        price: card.dataset.price,
        desc: card.dataset.desc,
        img: card.dataset.img
      };

      document.getElementById("modal-title").innerText = selectedProduct.name;
      document.getElementById("modal-price").innerText = "Rs " + selectedProduct.price;
      document.getElementById("modal-desc").innerText = selectedProduct.desc;
      document.getElementById("modal-img").src = "../" + selectedProduct.img;

      modal.classList.remove("hidden");
    });
  });

  // Size selection
  document.querySelectorAll(".size-opt").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".size-opt").forEach(b => b.classList.remove("active-size"));
      btn.classList.add("active-size");
      selectedProduct.size = btn.dataset.size;
    });
  });
}

function closeModal() {
  const modal = document.getElementById("product-modal");
  if (modal) modal.classList.add("hidden");
}

function addToCartConfirm() {
  const productForCart = {
    productId: selectedProduct.id,
    productName: selectedProduct.name,
    price: parseInt(selectedProduct.price),
    quantity: 1,
    size: selectedProduct.size || "M",
    color: "Black",
    image: selectedProduct.img
  };

  let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
  const existingIndex = cartItems.findIndex(item =>
    item.productId === productForCart.productId && item.size === productForCart.size
  );

  if (existingIndex > -1) {
    cartItems[existingIndex].quantity += 1;
  } else {
    cartItems.push(productForCart);
  }

  localStorage.setItem('cartItems', JSON.stringify(cartItems));

  // Dispatch custom event to update cart count
  window.dispatchEvent(new Event('cartUpdated'));

  // Also try to update cart count directly if the function exists
  if (typeof updateCartCountBadge === 'function') {
    updateCartCountBadge();
  }

  alert(`${selectedProduct.name} (${productForCart.size}) added to cart`);
  closeModal();
}

function selectSwatch(swatch) {
  const swatches = swatch.parentElement.querySelectorAll('.swatch');
  swatches.forEach(s => s.classList.remove('active'));
  swatch.classList.add('active');
}

document.addEventListener('DOMContentLoaded', () => {
  loadHomeProducts();
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});
