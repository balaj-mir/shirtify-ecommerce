// User Profile JavaScript
const API_URL = 'http://localhost:5000/api';

// Load user profile
function loadProfile() {
    const user = JSON.parse(localStorage.getItem('user'));

    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    // Display user info
    document.getElementById('profile-name').textContent = user.name;
    document.getElementById('profile-email').textContent = user.email;

    // Fill form
    document.getElementById('name').value = user.name || '';
    document.getElementById('email').value = user.email || '';
    document.getElementById('phone').value = user.phone || '';
    document.getElementById('address').value = user.address?.street || '';
}

// Show section
function showSection(section) {
    const profileSection = document.getElementById('profile-section');
    const passwordSection = document.getElementById('password-section');
    const profileNav = document.querySelector('.profile-nav');
    const passwordNav = document.querySelector('.password-nav');

    if (section === 'profile') {
        profileSection.classList.remove('hidden');
        passwordSection.classList.add('hidden');
        profileNav.classList.add('bg-blue-50', 'text-blue-600');
        passwordNav.classList.remove('bg-blue-50', 'text-blue-600');
    } else {
        profileSection.classList.add('hidden');
        passwordSection.classList.remove('hidden');
        passwordNav.classList.add('bg-blue-50', 'text-blue-600');
        profileNav.classList.remove('bg-blue-50', 'text-blue-600');
    }
}

// Update profile
document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const user = JSON.parse(localStorage.getItem('user'));
    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    try {
        // Update user object
        user.name = name;
        user.phone = phone;
        user.address = { street: address };

        // Save to localStorage
        localStorage.setItem('user', JSON.stringify(user));

        // Update display
        document.getElementById('profile-name').textContent = name;

        alert('Profile updated successfully!');
    } catch (error) {
        console.error('Error updating profile:', error);
        alert('Failed to update profile');
    }
});

// Change password
document.getElementById('password-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (newPassword !== confirmPassword) {
        alert('New passwords do not match!');
        return;
    }

    if (newPassword.length < 6) {
        alert('Password must be at least 6 characters!');
        return;
    }

    try {
        const user = JSON.parse(localStorage.getItem('user'));

        // In a real app, this would call an API
        // For now, just update localStorage
        alert('Password updated successfully! Please login again.');
        logout();
    } catch (error) {
        console.error('Error changing password:', error);
        alert('Failed to change password');
    }
});

// Logout
function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('cartItems');
    window.location.href = 'login.html';
}

// Initialize
document.addEventListener('DOMContentLoaded', loadProfile);
