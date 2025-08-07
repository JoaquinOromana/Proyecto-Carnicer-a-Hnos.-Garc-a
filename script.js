// Datos de productos
const productos = [
    {
        id: 1,
        nombre: "Carne de Res Premium",
        precio: 25.99,
        categoria: "res",
        descripcion: "Corte premium de res, ideal para asados y parrillas.",
        emoji: "🥩",
        badge: "premium",
        badgeText: "Premium"
    },
    {
        id: 2,
        nombre: "Pollo Fresco",
        precio: 12.50,
        categoria: "pollo",
        descripcion: "Pollo fresco de granja, perfecto para cualquier preparación.",
        emoji: "🍗",
        badge: "fresh",
        badgeText: "Fresco"
    },
    {
        id: 3,
        nombre: "Cerdo Ibérico",
        precio: 18.75,
        categoria: "cerdo",
        descripcion: "Cerdo ibérico de la mejor calidad, sabor excepcional.",
        emoji: "🥓",
        badge: "organic",
        badgeText: "Orgánico"
    },
    {
        id: 4,
        nombre: "Cordero Tierno",
        precio: 32.00,
        categoria: "cordero",
        descripcion: "Cordero tierno y jugoso, perfecto para ocasiones especiales.",
        emoji: "🐑",
        badge: "artisan",
        badgeText: "Artesanal"
    },
    {
        id: 5,
        nombre: "Chorizo Casero",
        precio: 8.99,
        categoria: "embutidos",
        descripcion: "Chorizo casero con especias tradicionales.",
        emoji: "🌭",
        badge: "fresh",
        badgeText: "Casero"
    },
    {
        id: 6,
        nombre: "Jamón Serrano",
        precio: 45.00,
        categoria: "embutidos",
        descripcion: "Jamón serrano curado, sabor intenso y tradicional.",
        emoji: "🍖",
        badge: "premium",
        badgeText: "Premium"
    }
];

// Variables globales
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];
let filtroActual = 'todos';

// Inicialización cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Función principal de inicialización
function initializeApp() {
    renderProducts();
    setupFilters();
    updateCartDisplay();
    setupCartEvents();
    setupMobileMenu();
    setupSmoothScrolling();
}

// Renderizar productos
function renderProducts(filter = 'todos') {
    const productGrid = document.querySelector('.productos-grid');
    if (!productGrid) return;
    
    // Limpiar grid
    productGrid.innerHTML = '';
    
    // Filtrar productos
    const filteredProducts = filter === 'todos' 
        ? productos 
        : productos.filter(product => product.categoria === filter);
    
    // Crear cards de productos
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productGrid.appendChild(productCard);
    });
    
    // Animar entrada
    animateProductCards();
}

// Crear card de producto
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'producto-card';
    card.innerHTML = `
        <div class="producto-emoji">${product.emoji}</div>
        <div class="producto-badge">${product.badgeText}</div>
        <h3 class="producto-nombre">${product.nombre}</h3>
        <p class="producto-descripcion">${product.descripcion}</p>
        <div class="producto-precio">$${product.precio.toFixed(2)}</div>
        <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
            Agregar al Carrito
        </button>
    `;
    return card;
}

// Configurar filtros
function setupFilters() {
    const filterButtons = document.querySelectorAll('.filtro-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remover clase active de todos los botones
            filterButtons.forEach(btn => btn.classList.remove('active'));
            
            // Agregar clase active al botón clickeado
            this.classList.add('active');
            
            // Obtener filtro y renderizar
            const filter = this.getAttribute('data-filter');
            filtroActual = filter;
            renderProducts(filter);
        });
    });
}

// Agregar producto al carrito
function addToCart(productId) {
    const product = productos.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = carrito.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.cantidad += 1;
    } else {
        carrito.push({
            id: product.id,
            nombre: product.nombre,
            precio: product.precio,
            cantidad: 1
        });
    }
    
    saveCart();
    updateCartDisplay();
    showNotification(`${product.nombre} agregado al carrito`, 'success');
}

// Remover producto del carrito
function removeFromCart(productId) {
    carrito = carrito.filter(item => item.id !== productId);
    saveCart();
    updateCartDisplay();
    showNotification('Producto eliminado del carrito', 'success');
}

// Actualizar cantidad en carrito
function updateQuantity(productId, change) {
    const item = carrito.find(item => item.id === productId);
    if (!item) return;
    
    item.cantidad += change;
    
    if (item.cantidad <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        updateCartDisplay();
    }
}

// Guardar carrito en localStorage
function saveCart() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

// Actualizar visualización del carrito
function updateCartDisplay() {
    updateCartCounter();
    updateCartDropdown();
}

// Actualizar contador del carrito
function updateCartCounter() {
    const counter = document.querySelector('.carrito-contador');
    if (!counter) return;
    
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    counter.textContent = totalItems;
    counter.style.display = totalItems > 0 ? 'flex' : 'none';
}

// Actualizar dropdown del carrito
function updateCartDropdown() {
    const cartItems = document.querySelector('.carrito-items');
    const cartTotal = document.querySelector('.carrito-total');
    
    if (!cartItems || !cartTotal) return;
    
    if (carrito.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666;">El carrito está vacío</p>';
        cartTotal.textContent = 'Total: $0.00';
        return;
    }
    
    // Renderizar items del carrito
    cartItems.innerHTML = carrito.map(item => `
        <div class="carrito-item">
            <div>
                <div style="font-weight: bold;">${item.nombre}</div>
                <div style="color: #666;">$${item.precio.toFixed(2)} x ${item.cantidad}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <button onclick="updateQuantity(${item.id}, -1)" style="background: #e74c3c; color: white; border: none; border-radius: 50%; width: 25px; height: 25px; cursor: pointer;">-</button>
                <span>${item.cantidad}</span>
                <button onclick="updateQuantity(${item.id}, 1)" style="background: #27ae60; color: white; border: none; border-radius: 50%; width: 25px; height: 25px; cursor: pointer;">+</button>
                <button onclick="removeFromCart(${item.id})" style="background: #e74c3c; color: white; border: none; border-radius: 4px; padding: 4px 8px; cursor: pointer; margin-left: 0.5rem;">×</button>
            </div>
        </div>
    `).join('');
    
    // Calcular y mostrar total
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    cartTotal.textContent = `Total: $${total.toFixed(2)}`;
}

// Configurar eventos del carrito
function setupCartEvents() {
    const cartIcon = document.querySelector('.carrito-icono');
    const cartDropdown = document.querySelector('.carrito-dropdown');
    
    if (cartIcon && cartDropdown) {
        cartIcon.addEventListener('click', function() {
            cartDropdown.classList.toggle('show');
        });
        
        // Cerrar dropdown al hacer click fuera
        document.addEventListener('click', function(e) {
            if (!cartIcon.contains(e.target) && !cartDropdown.contains(e.target)) {
                cartDropdown.classList.remove('show');
            }
        });
    }
    
    // Configurar botón de checkout
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
}

// Función de checkout (WhatsApp)
function checkout() {
    if (carrito.length === 0) {
        showNotification('El carrito está vacío', 'error');
        return;
    }
    
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    let message = '¡Hola! Me gustaría hacer el siguiente pedido:\n\n';
    
    carrito.forEach(item => {
        message += `• ${item.nombre} x${item.cantidad} - $${(item.precio * item.cantidad).toFixed(2)}\n`;
    });
    
    message += `\nTotal: $${total.toFixed(2)}`;
    
    const whatsappUrl = `https://wa.me/1234567890?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    showNotification('Redirigiendo a WhatsApp...', 'success');
}

// Mostrar notificaciones
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notificacion ${type}`;
    notification.textContent = message;
    
    const container = document.querySelector('.notificaciones') || createNotificationContainer();
    container.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Crear contenedor de notificaciones
function createNotificationContainer() {
    const container = document.createElement('div');
    container.className = 'notificaciones';
    document.body.appendChild(container);
    return container;
}

// Configurar menú móvil
function setupMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
        
        // Cerrar menú al hacer click en un enlace
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                navMenu.classList.remove('active');
                hamburger.classList.remove('active');
            });
        });
    }
}

// Configurar scroll suave
function setupSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Animar cards de productos
function animateProductCards() {
    const cards = document.querySelectorAll('.producto-card');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// Configurar formulario de contacto
function setupContactForm() {
    const form = document.querySelector('.contacto-form form');
    
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(form);
            const name = formData.get('nombre');
            const email = formData.get('email');
            const message = formData.get('mensaje');
            
            if (name && email && message) {
                showNotification('Mensaje enviado correctamente', 'success');
                form.reset();
            } else {
                showNotification('Por favor completa todos los campos', 'error');
            }
        });
    }
}

// Inicializar formulario de contacto cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    setupContactForm();
});