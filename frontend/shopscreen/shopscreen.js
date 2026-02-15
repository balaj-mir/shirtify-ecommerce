// Enhanced Shop Screen with Search and Filters
const API_URL = 'http://localhost:5000/api';

let allProducts = [];
let filteredProducts = [];
let selectedFilters = {
    search: '',
    category: 'all',
    priceRange: 'all',
    size: 'all',
    colors: new Set()
};

// Load products from API
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        const data = await response.json();

        if (data.success) {
            allProducts = data.data;
            filteredProducts = [...allProducts];
            renderProducts();
        } else {
            // Fallback to hardcoded products if API fails
            console.warn('API failed, using hardcoded products');
            loadHardcodedProducts();
        }
    } catch (error) {
        console.error('Error loading products:', error);
        loadHardcodedProducts();
    }
}

// Fallback hardcoded products
function loadHardcodedProducts() {
    const productCards = document.querySelectorAll('.product-card');
    allProducts = Array.from(productCards).map(card => ({
        _id: card.dataset.id,
        name: card.dataset.name,
        price: parseInt(card.dataset.price),
        description: card.dataset.desc,
        image: card.dataset.img,
        category: 'Casual',
        sizes: ['S', 'M', 'L', 'XL'],
        colors: ['Black', 'White'],
        stock: 50
    }));
    filteredProducts = [...allProducts];
}

// Search functionality
function handleSearch(searchTerm) {
    selectedFilters.search = searchTerm.toLowerCase();
    applyFilters();
}

// Category filter
function handleCategoryFilter(category) {
    selectedFilters.category = category;
    applyFilters();
}

// Price filter
function handlePriceFilter(range) {
    selectedFilters.priceRange = range;
    applyFilters();
}

// Size filter
function handleSizeFilter(size) {
    selectedFilters.size = size;
    applyFilters();
}

// Color filter
function toggleColorFilter(color) {
    if (selectedFilters.colors.has(color)) {
        selectedFilters.colors.delete(color);
    } else {
        selectedFilters.colors.add(color);
    }
    applyFilters();
}

// Apply all filters
function applyFilters() {
    filteredProducts = allProducts.filter(product => {
        // Search filter
        if (selectedFilters.search) {
            const searchMatch = product.name.toLowerCase().includes(selectedFilters.search) ||
                (product.description && product.description.toLowerCase().includes(selectedFilters.search));
            if (!searchMatch) return false;
        }

        // Category filter
        if (selectedFilters.category !== 'all') {
            if (product.category !== selectedFilters.category) return false;
        }

        // Price filter
        if (selectedFilters.priceRange !== 'all') {
            const price = product.price;
            const ranges = {
                '1000-1500': [1000, 1500],
                '1500-2000': [1500, 2000],
                '2000-3000': [2000, 3000],
                '3000-3500': [3000, 3500]
            };
            const [min, max] = ranges[selectedFilters.priceRange] || [0, Infinity];
            if (price < min || price > max) return false;
        }

        // Size filter
        if (selectedFilters.size !== 'all') {
            if (!product.sizes || !product.sizes.includes(selectedFilters.size)) return false;
        }

        // Color filter
        if (selectedFilters.colors.size > 0) {
            if (!product.colors) return false;
            const hasColor = product.colors.some(color =>
                selectedFilters.colors.has(color.toLowerCase())
            );
            if (!hasColor) return false;
        }

        return true;
    });

    renderProducts();
    updateFilterUI();
}

// Render products
function renderProducts() {
    const container = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');

    if (!container) return;

    if (filteredProducts.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-16">
                <i class="fas fa-search text-gray-300 text-6xl mb-4"></i>
                <h3 class="text-2xl font-semibold text-gray-700 mb-2">No products found</h3>
                <p class="text-gray-500 mb-4">Try adjusting your filters</p>
                <button onclick="clearAllFilters()" class="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                    Clear Filters
                </button>
            </div>
        `;
        return;
    }

    container.innerHTML = filteredProducts.map(product => {
        // Handle image paths correctly based on where they are stored
        const imagePath = product.image.startsWith('http') ? product.image : `../${product.image}`;

        return `
            <div class="group product-card" 
                 data-id="${product._id}" 
                 data-name="${product.name}" 
                 data-price="${product.price}" 
                 data-desc="${product.description || ''}" 
                 data-img="${imagePath}">
                <div class="aspect-[4/5] bg-slate-100 rounded-2xl overflow-hidden mb-5 relative">
                    <img src="${imagePath}" alt="${product.name}"
                         class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500">
                    ${product.stock === 0 ? '<div class="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center"><span class="text-white font-bold">Out of Stock</span></div>' : ''}
                </div>
                <h3 class="text-xl font-medium text-slate-900 mb-2">${product.name}</h3>
                <div class="flex gap-2 mb-4">
                    ${(product.colors || ['Black', 'White']).slice(0, 4).map(color => `
                        <div class="w-4 h-4 rounded-full ${getColorClass(color)}"></div>
                    `).join('')}
                </div>
                <div class="flex items-center justify-between">
                    <span class="font-medium text-lg">Rs ${product.price.toLocaleString()}</span>
                    <button class="add-btn flex items-center gap-2 bg-[#94D5E0] hover:bg-[#7DDDEE] text-white px-4 py-1.5 rounded-full transition-all shadow-sm hover:shadow-md" ${product.stock === 0 ? 'disabled' : ''}>
                        <i data-lucide="shopping-cart" class="w-4 h-4"></i>
                        <span class="font-medium text-sm">Add</span>
                    </button>
                </div>
            </div>
        `;
    }).join('');

    // Reinitialize modal listeners
    initializeModalListeners();
    lucide.createIcons();
}

// Get color class for display
function getColorClass(color) {
    const colorMap = {
        'black': 'bg-black',
        'white': 'bg-white border border-slate-200',
        'red': 'bg-red-500',
        'blue': 'bg-blue-500',
        'green': 'bg-green-500',
        'yellow': 'bg-yellow-400',
        'orange': 'bg-orange-500',
        'teal': 'bg-teal-500',
        'emerald': 'bg-emerald-500'
    };
    return colorMap[color.toLowerCase()] || 'bg-gray-500';
}

// Clear all filters
function clearAllFilters() {
    selectedFilters = {
        search: '',
        category: 'all',
        priceRange: 'all',
        size: 'all',
        colors: new Set()
    };

    // Reset UI
    document.querySelector('.search-box input').value = '';
    document.querySelectorAll('select').forEach(select => select.selectedIndex = 0);
    document.querySelectorAll('.grid button').forEach(btn => {
        btn.classList.remove('ring-slate-400');
    });

    applyFilters();
}

// Update filter UI
function updateFilterUI() {
    const resultCount = document.getElementById('result-count');
    if (resultCount) {
        resultCount.textContent = `${filteredProducts.length} Products`;
    }
}

// Initialize modal listeners
function initializeModalListeners() {
    const modal = document.getElementById('product-modal');
    const modalContent = document.getElementById('modal-content');
    const viewState = document.getElementById('modal-view-state');
    const successState = document.getElementById('modal-success-state');
    const sizeButtons = document.querySelectorAll('.size-opt');

    const mImg = document.getElementById('modal-img');
    const mTitle = document.getElementById('modal-title');
    const mPrice = document.getElementById('modal-price');
    const mDesc = document.getElementById('modal-desc');
    const sName = document.getElementById('success-product-name');

    document.querySelectorAll('.add-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const data = card.dataset;

            mImg.src = data.img;
            mTitle.textContent = data.name;
            mPrice.textContent = `Rs ${data.price}`;
            mDesc.textContent = data.desc;
            sName.textContent = data.name;

            viewState.classList.remove('hidden');
            successState.classList.add('hidden');
            successState.classList.remove('flex');

            sizeButtons.forEach(b => {
                b.classList.remove('bg-sky-50', 'border-sky-400', 'text-sky-500');
                if (b.dataset.size === 'M') {
                    b.classList.add('bg-sky-50', 'border-sky-400', 'text-sky-500');
                }
            });

            modal.classList.remove('modal-hidden');
            modal.classList.add('modal-visible');

            setTimeout(() => {
                modalContent.classList.remove('scale-out');
                modalContent.classList.add('scale-in');
            }, 10);
        });
    });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();

    // Search bar listener
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            handleSearch(e.target.value);
        });
    }

    // Size filter listener
    const sizeSelect = document.querySelector('select');
    if (sizeSelect) {
        sizeSelect.addEventListener('change', (e) => {
            const size = e.target.value === 'All Sizes' ? 'all' : e.target.value.charAt(0);
            handleSizeFilter(size);
        });
    }

    // Price filter listener
    const priceSelect = document.querySelectorAll('select')[1];
    if (priceSelect) {
        priceSelect.addEventListener('change', (e) => {
            handlePriceFilter(e.target.value === 'all' ? 'all' : e.target.value);
        });
    }

    // Color filter listeners
    const colorButtons = document.querySelectorAll('.mb-8 .grid button');
    colorButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('ring-slate-400');
            const colorClass = btn.className.match(/bg-(\w+)-\d+/);
            if (colorClass) {
                toggleColorFilter(colorClass[1]);
            }
        });
    });
});

// Close modal function
function closeModal() {
    const modal = document.getElementById('product-modal');
    const modalContent = document.getElementById('modal-content');

    modalContent.classList.remove('scale-in');
    modalContent.classList.add('scale-out');

    setTimeout(() => {
        modal.classList.remove('modal-visible');
        modal.classList.add('modal-hidden');
    }, 300);
}

// Add to cart confirmation
function addToCartConfirm() {
    const viewState = document.getElementById('modal-view-state');
    const successState = document.getElementById('modal-success-state');
    const modal = document.getElementById('product-modal');
    const card = document.querySelector('.product-card');

    // Get selected size
    const selectedSize = document.querySelector('.size-opt.bg-sky-50')?.dataset.size || 'M';

    // Get product data
    const productData = {
        productId: card.dataset.id,
        productName: document.getElementById('modal-title').textContent,
        price: parseInt(card.dataset.price),
        quantity: 1,
        size: selectedSize,
        color: 'Black',
        image: card.dataset.img
    };

    // Add to cart
    let cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];

    // Check if item already exists
    const existingIndex = cartItems.findIndex(item =>
        item.productId === productData.productId && item.size === productData.size
    );

    if (existingIndex > -1) {
        cartItems[existingIndex].quantity += 1;
    } else {
        cartItems.push(productData);
    }

    localStorage.setItem('cartItems', JSON.stringify(cartItems));

    // Dispatch custom event to update cart count
    window.dispatchEvent(new Event('cartUpdated'));

    // Also try to update cart count directly if the function exists
    if (typeof updateCartCountBadge === 'function') {
        updateCartCountBadge();
    }

    // Show success state
    viewState.style.opacity = '0';

    setTimeout(() => {
        viewState.classList.add('hidden');
        successState.classList.remove('hidden');
        successState.classList.add('flex');
        void successState.offsetWidth;
        successState.style.opacity = '0';
        successState.style.transition = 'opacity 0.3s ease';
        successState.style.opacity = '1';

        lucide.createIcons();
    }, 200);
}

// Update cart count
function updateCartCount() {
    const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    const cartBadge = document.querySelector('.cart-count');
    if (cartBadge) {
        cartBadge.textContent = totalItems;
        cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
    }
}

// Size selection
document.addEventListener('DOMContentLoaded', () => {
    const sizeButtons = document.querySelectorAll('.size-opt');
    sizeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            sizeButtons.forEach(b => b.classList.remove('bg-sky-50', 'border-sky-400', 'text-sky-500'));
            btn.classList.add('bg-sky-50', 'border-sky-400', 'text-sky-500');
        });
    });
});

// Initialize footer
function initFooter() {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

document.addEventListener('DOMContentLoaded', initFooter);