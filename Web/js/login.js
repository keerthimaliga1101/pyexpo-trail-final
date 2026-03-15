/**
 * Login Form Handler
 * Manages form submission, validation, and user feedback
 */

class LoginHandler {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        
        this.init();
    }

    init() {
        // Add form submission handler
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        // Add input validation on focus
        this.usernameInput.addEventListener('focus', () => this.handleInputFocus(this.usernameInput));
        this.passwordInput.addEventListener('focus', () => this.handleInputFocus(this.passwordInput));

        // Add input validation on blur
        this.usernameInput.addEventListener('blur', () => this.validateUsername());
        this.passwordInput.addEventListener('blur', () => this.validatePassword());

        // Real-time validation
        this.usernameInput.addEventListener('input', () => this.validateUsername());
        this.passwordInput.addEventListener('input', () => this.validatePassword());
    }

    handleInputFocus(input) {
        // Add focus effect
        input.parentElement.style.transform = 'scale(1.02)';
    }

    validateUsername() {
        const value = this.usernameInput.value.trim();
        
        if (value.length < 3) {
            this.setInputError(this.usernameInput, 'Username must be at least 3 characters');
            return false;
        } else {
            this.clearInputError(this.usernameInput);
            return true;
        }
    }

    validatePassword() {
        const value = this.passwordInput.value;
        
        if (value.length < 6) {
            this.setInputError(this.passwordInput, 'Password must be at least 6 characters');
            return false;
        } else {
            this.clearInputError(this.passwordInput);
            return true;
        }
    }

    setInputError(input, message) {
        input.style.borderColor = 'var(--danger)';
        input.style.background = 'rgba(224, 64, 64, 0.06)';

        // Remove existing error message if present
        const existingError = input.nextElementSibling;
        if (existingError && existingError.classList.contains('error-message')) {
            existingError.remove();
        }

        // Add error message
        const errorMsg = document.createElement('small');
        errorMsg.classList.add('error-message');
        errorMsg.style.cssText = `
            color: #ff6b6b;
            display: block;
            margin-top: 5px;
            font-size: 11px;
            letter-spacing: 0.5px;
        `;
        errorMsg.textContent = message;
        input.parentElement.appendChild(errorMsg);
    }

    clearInputError(input) {
        input.style.borderColor = 'var(--border-subtle)';
        input.style.background = 'var(--panel-bg)';

        // Remove error message
        const errorMsg = input.parentElement.querySelector('.error-message');
        if (errorMsg) {
            errorMsg.remove();
        }
    }

    async handleSubmit(e) {
        e.preventDefault();

        // Validate all fields
        const usernameValid = this.validateUsername();
        const passwordValid = this.validatePassword();

        if (!usernameValid || !passwordValid) {
            this.showNotification('Please fix the errors above', 'error');
            return;
        }

        // Proceed with login
        await this.submitLogin();
    }

    async submitLogin() {
        // Show loading state
        const submitBtn = this.form.querySelector('.submit-btn');
        const originalText = submitBtn.innerHTML;
        
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="btn-icon">⏳</span><span class="btn-text">Authenticating...</span>';
        submitBtn.style.opacity = '0.7';

        try {
            // Simulate API call delay
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Get form data
            const username = this.usernameInput.value.trim();
            const password = this.passwordInput.value;

            // Prepare login data
            const loginData = {
                username: username,
                password: password,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent
            };

            // Here you would normally send this to your backend
            console.log('Login attempt:', loginData);

            // Simulate successful login (in real scenario, validate with backend)
            if (username && password.length >= 6) {
                this.showLoginSuccess(username);
                this.characterCelebrate();
            }
        } catch (error) {
            console.error('Login error:', error);
            this.showNotification('Login failed. Please try again.', 'error');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            submitBtn.style.opacity = '1';
        }
    }

    showLoginSuccess(username) {
        // Create success message
        const successDiv = document.createElement('div');
        successDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: var(--panel-bg);
            border: 1px solid var(--border-subtle);
            border-radius: 10px;
            padding: 36px;
            text-align: center;
            z-index: 2000;
            box-shadow: 0 18px 48px var(--shadow-soft);
            animation: fadeInPage 0.4s ease-out;
        `;

        successDiv.innerHTML = `
            <h2 style="color: var(--accent-primary); margin-bottom: 12px; font-size: 22px;">Welcome, ${username}!</h2>
            <p style="color: var(--text-primary); margin-bottom: 8px;">Authentication successful</p>
            <p style="color: var(--text-muted); font-size: 12px;">Login completed</p>
        `;

        document.body.appendChild(successDiv);
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            bottom: 30px;
            right: 30px;
            padding: 15px 25px;
            background: var(--panel-bg);
            border: 1px solid var(--border-subtle);
            border-radius: 6px;
            color: var(--text-primary);
            font-size: 13px;
            z-index: 1000;
            animation: slideIn 0.4s ease-out;
            box-shadow: 0 12px 30px var(--shadow-soft);
        `;

        if (type === 'error') {
            notification.style.borderColor = '#ff6b6b';
            notification.style.background = 'rgba(255, 107, 107, 0.06)';
            notification.style.color = '#ff6b6b';
        } else if (type === 'warning') {
            notification.style.borderColor = '#ffd93d';
            notification.style.background = 'rgba(255, 217, 61, 0.06)';
            notification.style.color = '#ffd93d';
        }

        notification.textContent = message;
        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.4s ease-out forwards';
            setTimeout(() => {
                notification.remove();
            }, 400);
        }, 5000);
    }

    characterCelebrate() {
        // Get character animator if available
        if (window.characterAnimator) {
            window.characterAnimator.celebrateSuccess();
        }
    }
}

// Add fadeOut animation style
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(20px);
        }
    }
    
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(30px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
`;
document.head.appendChild(style);

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new LoginHandler();
});

// Make character animator globally accessible
let characterAnimator;
document.addEventListener('DOMContentLoaded', () => {
    // This will be set by character.js
    window.characterAnimator = characterAnimator;
});
