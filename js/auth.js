// ============================================
// 🔐 MARKAZLASHTIRILGAN AUTHENTICATION TIZIMI
// Oddiy obunachilar va Admin uchun bitta joyda
// ============================================

// ===== AUTH CONSTANTS =====
const AUTH_CONFIG = {
    ADMIN: {
        username: 'admin',
        password: 'admin123'
    },
    STORAGE: {
        user: 'currentUser',
        admin: 'adminLoggedIn',
        userSession: 'userSession'
    }
};

// ===== TAB SWITCHING =====
function switchTab(tabName) {
    // Hide all content
    document.getElementById('userLogin').classList.remove('active');
    document.getElementById('adminLogin').classList.remove('active');
    
    // Remove active from all tabs
    document.querySelectorAll('.login-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected content
    if (tabName === 'user') {
        document.getElementById('userLogin').classList.add('active');
        document.querySelectorAll('.login-tab')[0].classList.add('active');
        document.getElementById('userName').focus();
    } else if (tabName === 'admin') {
        document.getElementById('adminLogin').classList.add('active');
        document.querySelectorAll('.login-tab')[1].classList.add('active');
        document.getElementById('adminUser').focus();
    }
    
    // Clear error/success messages
    clearMessages();
}

// ===== USER LOGIN =====
function userLogin(event) {
    event.preventDefault();
    
    const userName = document.getElementById('userName').value.trim() || 'Mehmon';
    const errorEl = document.getElementById('userError');
    const successEl = document.getElementById('userSuccess');
    
    clearMessages();
    
    // Save user data
    const userData = {
        id: 'user-' + Date.now(),
        name: userName,
        loginTime: new Date().toISOString(),
        type: 'user'
    };
    
    try {
        localStorage.setItem(AUTH_CONFIG.STORAGE.user, JSON.stringify(userData));
        sessionStorage.setItem(AUTH_CONFIG.STORAGE.userSession, 'true');
        
        successEl.textContent = `✅ Xush kelibsiz, ${userName}!`;
        successEl.style.display = 'block';
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    } catch (e) {
        showError(errorEl, 'Tizim xatosi. Iltimos, qayta urinib ko\'ring.');
    }
}

// ===== ADMIN LOGIN =====
function adminLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('adminUser').value;
    const password = document.getElementById('adminPass').value;
    const errorEl = document.getElementById('adminError');
    const successEl = document.getElementById('adminSuccess');
    
    clearMessages();
    
    // Check credentials
    if (username === AUTH_CONFIG.ADMIN.username && password === AUTH_CONFIG.ADMIN.password) {
        try {
            const adminData = {
                id: 'admin-' + Date.now(),
                username: username,
                loginTime: new Date().toISOString(),
                type: 'admin'
            };
            
            sessionStorage.setItem(AUTH_CONFIG.STORAGE.admin, 'true');
            localStorage.setItem(AUTH_CONFIG.STORAGE.user, JSON.stringify(adminData));
            
            successEl.textContent = '✅ Admin sifatida kirildi! Redirect qilinyapt...';
            successEl.style.display = 'block';
            
            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 1500);
        } catch (e) {
            showError(errorEl, 'Tizim xatosi. Iltimos, qayta urinib ko\'ring.');
        }
    } else {
        showError(errorEl, '❌ Noto\'g\'ri username yoki parol!');
    }
}

// ===== HELPER FUNCTIONS =====
function showError(element, message) {
    element.textContent = message;
    element.style.display = 'block';
}

function clearMessages() {
    document.getElementById('userError').style.display = 'none';
    document.getElementById('userSuccess').style.display = 'none';
    document.getElementById('adminError').style.display = 'none';
    document.getElementById('adminSuccess').style.display = 'none';
}

// ===== GLOBAL AUTH FUNCTIONS (for main.js & admin.js) =====

// Check if user is logged in
function isUserLoggedIn() {
    return sessionStorage.getItem(AUTH_CONFIG.STORAGE.userSession) === 'true';
}

// Check if admin is logged in
function isAdminLoggedIn() {
    return sessionStorage.getItem(AUTH_CONFIG.STORAGE.admin) === 'true';
}

// Get current user data
function getCurrentUser() {
    try {
        const userData = localStorage.getItem(AUTH_CONFIG.STORAGE.user);
        return userData ? JSON.parse(userData) : null;
    } catch (e) {
        return null;
    }
}

// Get current user ID (for ratings, comments, etc)
function getCurrentUserID() {
    const user = getCurrentUser();
    return user ? user.id : 'anonymous-' + Date.now();
}

// Logout user (clear session)
function logout() {
    sessionStorage.removeItem(AUTH_CONFIG.STORAGE.userSession);
    sessionStorage.removeItem(AUTH_CONFIG.STORAGE.admin);
    // Don't clear localStorage - keep user data
    window.location.href = 'login.html';
}

// Logout admin specifically
function adminLogout() {
    sessionStorage.removeItem(AUTH_CONFIG.STORAGE.admin);
    sessionStorage.removeItem(AUTH_CONFIG.STORAGE.userSession);
    window.location.href = 'login.html';
}

// Check and redirect if not logged in (for protected pages)
function requireLogin() {
    if (!isUserLoggedIn() && !isAdminLoggedIn()) {
        window.location.href = 'login.html';
    }
}

// Check and redirect if not admin
function requireAdmin() {
    if (!isAdminLoggedIn()) {
        window.location.href = 'login.html?tab=admin';
    }
}

// ===== PAGE INITIALIZATION =====
document.addEventListener('DOMContentLoaded', function() {
    // Create particles if on login page
    const particlesContainer = document.getElementById('particles');
    if (particlesContainer) {
        createParticles();
    }
    
    // Check for tab parameter in URL
    const urlParams = new URLSearchParams(window.location.search);
    const tab = urlParams.get('tab');
    if (tab === 'admin') {
        switchTab('admin');
    }
    
    // Add Enter key support
    const userInputs = ['userName'];
    const adminInputs = ['adminUser', 'adminPass'];
    
    userInputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    userLogin(new Event('submit'));
                }
            });
        }
    });
    
    adminInputs.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    adminLogin(new Event('submit'));
                }
            });
        }
    });
});

// ===== PARTICLE ANIMATION (shared with main site) =====
function createParticles() {
    const particleContainer = document.getElementById('particles');
    if (!particleContainer) return;
    
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.width = Math.random() * 100 + 50 + 'px';
        particle.style.height = particle.style.width;
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 20 + 's';
        particle.style.animationDuration = (Math.random() * 20 + 20) + 's';
        particleContainer.appendChild(particle);
    }
}
