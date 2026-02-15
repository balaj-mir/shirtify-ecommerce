// Shirtify API Service
// This service handles all communication with the backend REST API
// Replaces localStorage-based data management with real HTTP requests

const API_BASE_URL = 'http://localhost:5000/api';

// API Service Object
const ShirtifyAPI = {
    // Authentication token management
    token: null,
    currentUser: null,

    // Initialize API service
    init() {
        // Load token from localStorage if exists
        this.token = localStorage.getItem('shirtify_token');
        const userData = localStorage.getItem('shirtify_user');
        if (userData) {
            this.currentUser = JSON.parse(userData);
        }
    },

    // Helper method to make API requests
    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        // Add auth token if available
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers,
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                // Handle Token Expiry / Unauthorized Access
                if (response.status === 401) {
                    console.warn('Unauthorized access. Redirecting to login...');
                    this.logout();
                    window.location.href = 'login.html';
                    return { success: false, error: 'Session expired' };
                }
                throw new Error(data.error || 'API request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error; // Re-throw to be handled by caller if needed
        }
    },

    // ==================== AUTHENTICATION ====================

    async login(email, password) {
        try {
            const data = await this.request('/auth/login', {
                method: 'POST',
                body: JSON.stringify({ email, password }),
            });

            if (data.success) {
                this.token = data.data.token;
                this.currentUser = data.data;
                localStorage.setItem('shirtify_token', this.token);
                localStorage.setItem('shirtify_user', JSON.stringify(this.currentUser));
            }

            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async register(name, email, password, role = 'admin') {
        try {
            const data = await this.request('/auth/register', {
                method: 'POST',
                body: JSON.stringify({ name, email, password, role }),
            });

            if (data.success) {
                this.token = data.data.token;
                this.currentUser = data.data;
                localStorage.setItem('shirtify_token', this.token);
                localStorage.setItem('shirtify_user', JSON.stringify(this.currentUser));
            }

            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async getCurrentUser() {
        try {
            const data = await this.request('/auth/me');
            if (data.success) {
                this.currentUser = data.data;
                localStorage.setItem('shirtify_user', JSON.stringify(this.currentUser));
            }
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('shirtify_token');
        localStorage.removeItem('shirtify_user');
    },

    isAuthenticated() {
        return this.token !== null && this.currentUser !== null;
    },

    async getAllUsers() {
        try {
            const data = await this.request('/auth/users');
            return data;
        } catch (error) {
            return { success: false, error: error.message, data: [] };
        }
    },

    // ==================== PRODUCTS ====================

    async getAllProducts(filters = {}) {
        try {
            const queryParams = new URLSearchParams();
            if (filters.category) queryParams.append('category', filters.category);
            if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
            if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
            if (filters.search) queryParams.append('search', filters.search);
            if (filters.sort) queryParams.append('sort', filters.sort);

            const queryString = queryParams.toString();
            const endpoint = queryString ? `/products?${queryString}` : '/products';

            const data = await this.request(endpoint);
            return data;
        } catch (error) {
            console.error('Error fetching products:', error);
            return { success: false, error: error.message, data: [] };
        }
    },

    async getProductById(id) {
        try {
            const data = await this.request(`/products/${id}`);
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async createProduct(productData) {
        try {
            const data = await this.request('/products', {
                method: 'POST',
                body: JSON.stringify(productData),
            });
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async updateProduct(id, updates) {
        try {
            const data = await this.request(`/products/${id}`, {
                method: 'PUT',
                body: JSON.stringify(updates),
            });
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async deleteProduct(id) {
        try {
            const data = await this.request(`/products/${id}`, {
                method: 'DELETE',
            });
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async getProductStats() {
        try {
            const data = await this.request('/products/stats');
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // ==================== ORDERS ====================

    async getAllOrders(filters = {}) {
        try {
            const queryParams = new URLSearchParams();
            if (filters.status) queryParams.append('status', filters.status);
            if (filters.startDate) queryParams.append('startDate', filters.startDate);
            if (filters.endDate) queryParams.append('endDate', filters.endDate);
            if (filters.sort) queryParams.append('sort', filters.sort);

            const queryString = queryParams.toString();
            const endpoint = queryString ? `/orders?${queryString}` : '/orders';

            const data = await this.request(endpoint);
            return data;
        } catch (error) {
            console.error('Error fetching orders:', error);
            return { success: false, error: error.message, data: [] };
        }
    },

    async getOrderById(id) {
        try {
            const data = await this.request(`/orders/${id}`);
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async createOrder(orderData) {
        try {
            const data = await this.request('/orders', {
                method: 'POST',
                body: JSON.stringify(orderData),
            });
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async updateOrder(id, updates) {
        try {
            const data = await this.request(`/orders/${id}`, {
                method: 'PUT',
                body: JSON.stringify(updates),
            });
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async deleteOrder(id) {
        try {
            const data = await this.request(`/orders/${id}`, {
                method: 'DELETE',
            });
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async getOrderStats() {
        try {
            const data = await this.request('/orders/stats');
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    async getAnalytics(period = 12) {
        try {
            const data = await this.request(`/orders/analytics?period=${period}`);
            return data;
        } catch (error) {
            return { success: false, error: error.message };
        }
    },

    // ==================== UTILITY FUNCTIONS ====================

    // Check API health
    async checkHealth() {
        try {
            const response = await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API Health Check Failed:', error);
            return { success: false, error: 'Backend server is not running' };
        }
    },
};

// Initialize on load
ShirtifyAPI.init();

// Backward compatibility wrapper for existing code
// This maintains the same interface as the old ShirtifyData object
const ShirtifyData = {
    products: [],
    orders: [],
    users: [], // Added users array
    currentUser: null,
    analyticsData: {
        dates: ['Oct 2023', 'Nov 2023', 'Dec 2023', 'Jan 2024', 'Feb 2024', 'Mar 2024',
            'Apr 2024', 'May 2024', 'Jun 2024', 'Jul 2024', 'Aug 2024', 'Sep 2024'],
        units: [420, 385, 450, 380, 425, 480, 510, 565, 620, 640, 595, 580],
        revenue: [1050000, 962500, 1125000, 950000, 1062500, 1200000,
            1275000, 1412500, 1550000, 1600000, 1487500, 1450000],
        products: [
            { name: 'Casual Round Neck', category: 'Casual', size: 'M', color: 'Black', units: 1250, revenue: 3125000, price: 2500, trend: '+15%' },
            { name: 'Casual V-Neck', category: 'Casual', size: 'L', color: 'White', units: 980, revenue: 2450000, price: 2500, trend: '+12%' },
            { name: 'Sports Performance', category: 'Sports', size: 'L', color: 'Blue', units: 850, revenue: 2550000, price: 3000, trend: '+22%' },
            { name: 'Graphic Print Urban', category: 'Graphic', size: 'M', color: 'Multi', units: 780, revenue: 2340000, price: 3000, trend: '+18%' },
            { name: 'Formal Polo', category: 'Formal', size: 'M', color: 'Navy', units: 720, revenue: 2520000, price: 3500, trend: '+8%' },
        ]
    },

    // Initialize - load data from API
    async init() {
        try {
            const productsResponse = await ShirtifyAPI.getAllProducts();
            if (productsResponse.success) {
                // Map products to the format expected by the dashboard
                this.products = (productsResponse.data || []).map(product => ({
                    id: product._id,
                    designName: product.name,
                    name: product.name,
                    description: product.description,
                    price: product.price,
                    image: product.image.startsWith('http') ? product.image : '../' + product.image,
                    category: product.category,
                    stock: product.stock !== undefined ? product.stock : 50,
                    stockBadge: product.stock < 10 ? 'Low Stock' : 'In Stock',
                    stockBadgeClass: product.stock < 10 ? 'bg-red-100 text-red-700 border-red-200' : 'bg-emerald-100 text-emerald-700 border-emerald-200',
                    featured: product.featured || false,
                    isCustom: product.isCustom || false
                }));
            }

            const ordersResponse = await ShirtifyAPI.getAllOrders();
            if (ordersResponse.success) {
                // Map orders to the format expected by the dashboard
                this.orders = (ordersResponse.data || []).map(order => {
                    const customerName = order.customer ? (typeof order.customer === 'string' ? order.customer : (order.customer.name || "Customer")) :
                        (order.shippingAddress ? order.shippingAddress.fullName : "Guest");

                    const location = order.customer && order.customer.city ? order.customer.city :
                        (order.shippingAddress ? order.shippingAddress.city : "Unknown");

                    const itemsSummary = Array.isArray(order.items) ?
                        `${order.items.length} item${order.items.length !== 1 ? 's' : ''} (${order.items.map(i => i.name || (i.product ? i.product.name : 'Product')).join(', ')})` :
                        (order.items || "No items");

                    const statusBadgeClass = {
                        'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
                        'Processing': 'bg-blue-100 text-blue-700 border-blue-200',
                        'Shipped': 'bg-purple-100 text-purple-700 border-purple-200',
                        'Delivered': 'bg-emerald-100 text-emerald-700 border-emerald-200',
                        'Cancelled': 'bg-red-100 text-red-700 border-red-200',
                        'pending': 'bg-amber-100 text-amber-700 border-amber-200',
                        'processing': 'bg-blue-100 text-blue-700 border-blue-200',
                        'shipped': 'bg-purple-100 text-purple-700 border-purple-200',
                        'delivered': 'bg-emerald-100 text-emerald-700 border-emerald-200'
                    };

                    const paymentBadgeClass = {
                        'cash-on-delivery': 'bg-gray-100 text-gray-700 border-gray-200',
                        'jazzcash': 'bg-red-100 text-red-700 border-red-200',
                        'easypaisa': 'bg-emerald-100 text-emerald-700 border-emerald-200',
                        'bank-transfer': 'bg-blue-100 text-blue-700 border-blue-200',
                        'card': 'bg-indigo-100 text-indigo-700 border-indigo-200'
                    };

                    const status = order.status ? (order.status.charAt(0).toUpperCase() + order.status.slice(1)) : 'Pending';

                    return {
                        id: order.orderNumber || order._id.toString().slice(-8).toUpperCase(),
                        realId: order._id,
                        customer: customerName,
                        location: location,
                        items: itemsSummary.length > 35 ? itemsSummary.substring(0, 32) + '...' : itemsSummary,
                        amount: order.totalAmount || order.totalPrice || 0,
                        payment: order.paymentMethod || 'COD',
                        paymentBadge: paymentBadgeClass[order.paymentMethod] || 'bg-gray-100 text-gray-700 border-gray-200',
                        status: status,
                        statusBadge: statusBadgeClass[order.status] || 'bg-gray-100 text-gray-700 border-gray-200',
                        orderDate: order.createdAt
                    };
                });
            }

            // Load users
            const usersResponse = await ShirtifyAPI.getAllUsers();
            if (usersResponse.success) {
                this.users = (usersResponse.data || []).map(user => ({
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role || 'User',
                    status: 'Active',
                    lastActive: 'Online'
                }));
            }

            // Load analytics
            const analyticsResponse = await ShirtifyAPI.getAnalytics();
            if (analyticsResponse.success && analyticsResponse.data) {
                const { timeline, products } = analyticsResponse.data;

                if (timeline && timeline.length > 0) {
                    this.analyticsData.dates = timeline.map(item => item.date);
                    this.analyticsData.units = timeline.map(item => item.units);
                    this.analyticsData.revenue = timeline.map(item => item.revenue);
                }

                if (products) {
                    this.analyticsData.products = products;
                }
            }

            this.currentUser = ShirtifyAPI.currentUser;
        } catch (error) {
            console.error('Error initializing data:', error);
        }
    },

    // Authentication
    async authenticateUser(email, password) {
        const result = await ShirtifyAPI.login(email, password);
        if (result.success) {
            this.currentUser = result.data;
            return { success: true, user: result.data };
        }
        return { success: false, message: result.error };
    },

    logoutUser() {
        ShirtifyAPI.logout();
        this.currentUser = null;
    },

    isAuthenticated() {
        return ShirtifyAPI.isAuthenticated();
    },

    getCurrentUser() {
        return ShirtifyAPI.currentUser;
    },

    // Product management
    async addProduct(product) {
        const result = await ShirtifyAPI.createProduct(product);
        if (result.success) {
            this.products.push(result.data);
        }
        return result.data;
    },

    async updateProduct(productId, updates) {
        const result = await ShirtifyAPI.updateProduct(productId, updates);
        if (result.success) {
            const index = this.products.findIndex(p => p._id === productId);
            if (index !== -1) {
                this.products[index] = result.data;
            }
        }
        return result.data;
    },

    async deleteProduct(productId) {
        const result = await ShirtifyAPI.deleteProduct(productId);
        if (result.success) {
            this.products = this.products.filter(p => p._id !== productId);
        }
        return result.success;
    },

    // Order management
    async addOrder(order) {
        const result = await ShirtifyAPI.createOrder(order);
        if (result.success) {
            this.orders.push(result.data);
        }
        return result.data;
    },

    async updateOrderStatus(orderId, newStatus) {
        const result = await ShirtifyAPI.updateOrder(orderId, { status: newStatus });
        if (result.success) {
            const index = this.orders.findIndex(o => o._id === orderId);
            if (index !== -1) {
                this.orders[index] = result.data;
            }
        }
        return result.data;
    },

    // Analytics
    async getKPIs() {
        const statsResponse = await ShirtifyAPI.getProductStats();
        const orderStatsResponse = await ShirtifyAPI.getOrderStats();

        if (statsResponse.success && orderStatsResponse.success) {
            return {
                totalProducts: statsResponse.data.totalProducts,
                totalOrders: orderStatsResponse.data.totalOrders,
                totalSales: orderStatsResponse.data.totalRevenue,
                totalCustomers: this.orders.length, // Simplified
            };
        }

        return {
            totalProducts: this.products.length,
            totalOrders: this.orders.length,
            totalSales: 0,
            totalCustomers: 0,
        };
    },

    getFilteredProducts(filters = {}) {
        // Client-side filtering for now
        let filtered = [...this.products];

        if (filters.color) {
            filtered = filtered.filter(p => p.colors && p.colors.includes(filters.color));
        }

        if (filters.size) {
            filtered = filtered.filter(p => p.sizes && p.sizes.includes(filters.size));
        }

        if (filters.minPrice) {
            filtered = filtered.filter(p => p.price >= filters.minPrice);
        }

        if (filters.maxPrice) {
            filtered = filtered.filter(p => p.price <= filters.maxPrice);
        }

        if (filters.category) {
            filtered = filtered.filter(p => p.category === filters.category);
        }

        return filtered;
    },
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { ShirtifyAPI, ShirtifyData };
}
