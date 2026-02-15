const API_URL = "http://localhost:5000/api";

document.addEventListener('DOMContentLoaded', () => {
    // LOGIN FORM HANDLER
    const authForm = document.getElementById('authForm');
    if (authForm) {
        const submitBtn = authForm.querySelector('.submit-btn');
        const emailInput = authForm.querySelector('input[type="email"]');
        const passwordInput = authForm.querySelector('input[type="password"]');

        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = emailInput.value.trim();
            const password = passwordInput.value;

            // Basic validation
            if (!email || !password) {
                alert('Please fill in all fields');
                return;
            }

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Logging in...';

                const response = await fetch(`${API_URL}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (data.success) {
                    // Store user info in localStorage
                    localStorage.setItem('user', JSON.stringify(data.user));
                    alert('Login successful!');
                    window.location.href = '../homescreen/homescreen.html';
                } else {
                    alert(data.message || 'Login failed');
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('Error connecting to server. Make sure backend is running.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Login';
            }
        });
    }

    // SIGNUP FORM HANDLER
    const signupForm = document.getElementById('signupFormElement');
    if (signupForm) {
        const nameInput = signupForm.querySelector('input[type="text"]');
        const emailInput = signupForm.querySelector('input[type="email"]');
        const passwordInput = signupForm.querySelector('input[type="password"]');
        const confirmPasswordInput = signupForm.querySelectorAll('input[type="password"]')[1];
        const submitBtn = signupForm.querySelector('.btn-create');

        signupForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const name = nameInput.value.trim();
            const email = emailInput.value.trim();
            const password = passwordInput.value;
            const confirmPassword = confirmPasswordInput.value;

            // Validation
            if (!name || !email || !password || !confirmPassword) {
                alert("Please fill in all fields");
                return;
            }

            if (name.length < 2) {
                alert("Name must be at least 2 characters");
                return;
            }

            if (password.length < 6) {
                alert("Password must be at least 6 characters");
                return;
            }

            if (password !== confirmPassword) {
                alert("Passwords do not match");
                return;
            }

            try {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Creating Account...';

                const response = await fetch(`${API_URL}/auth/signup`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, password, confirmPassword })
                });

                const data = await response.json();

                if (data.success) {
                    // Store user info in localStorage
                    localStorage.setItem('user', JSON.stringify(data.user));
                    alert('Account created successfully! Please login with your credentials.');
                    
                    // Reset signup form
                    signupForm.reset();
                    selectedRating = 0;
                    
                    // Switch to login tab
                    switchTab('login');
                    
                    // Pre-fill email in login form
                    const loginEmailInput = document.querySelector('#authForm input[type="email"]');
                    if (loginEmailInput) {
                        loginEmailInput.value = email;
                        loginEmailInput.focus();
                    }
                } else {
                    alert(data.message || 'Sign up failed');
                }
            } catch (error) {
                console.error('Signup error:', error);
                alert('Error connecting to server. Make sure backend is running.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Create Account';
            }
        });
    }
});