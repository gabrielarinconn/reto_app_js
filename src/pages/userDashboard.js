// Importa el servicio de autenticación
// Sirve para saber qué usuario está logueado, cerrar sesión, etc.
import { AuthService } from "../services/auth.js";

// Importa el servicio de almacenamiento
// Aquí se guardan los productos (menú) en localStorage
import { StorageService } from "../services/storage.js";

// Importa el servicio del carrito
// Maneja agregar, quitar productos y calcular el total
import { CartService } from "../services/cart.js";

// Importa el servicio de órdenes
// Sirve para crear y consultar pedidos
import { OrderService } from "../services/orders.js";

// Importa la función para cambiar de ruta (SPA)
// Permite navegar sin recargar la página
import { navigateTo } from "../main.js";


// Función principal que pinta (renderiza) el dashboard del usuario normal
// Recibe un contenedor HTML donde se va a mostrar todo
export function renderUserDashboard(container) {

    // Obtiene el usuario que está actualmente logueado
    const user = AuthService.getCurrentUser();

    // Inserta todo el HTML del dashboard dentro del contenedor
    // innerHTML reemplaza todo el contenido anterior
    container.innerHTML = `
        <header class="navbar">
            <div class="brand">Riwi Eats</div>
            <nav>
                <!-- Muestra el nombre del usuario -->
                <span>Hello, ${user.name}</span>

                <!-- Botón para ir al perfil -->
                <button onclick="window.navigateTo('/profile')" class="btn-text" style="margin-right:10px">
                    Profile
                </button>

                <!-- Botón para cerrar sesión -->
                <button id="logout-btn" class="btn-sm">Logout</button>
            </nav>
        </header>
        
        <div class="dashboard-container">
            <!-- Sección del menú -->
            <section class="menu-section">
                <h2>Menu</h2>

                <!-- Aquí se cargan los productos dinámicamente -->
                <div id="product-list" class="product-grid">Loading...</div>
            </section>
            
            <!-- Barra lateral -->
            <aside class="sidebar-section">

                <!-- Caja del carrito -->
                <div class="cart-box">
                    <h2>Your Cart</h2>

                    <!-- Productos del carrito -->
                    <div id="cart-items"></div>

                    <!-- Total del carrito -->
                    <div class="cart-total">
                        <strong>Total: $<span id="cart-total-amount">0</span></strong>
                    </div>

                    <!-- Botón para confirmar pedido -->
                    <button id="checkout-btn" class="btn-primary full-width">
                        Confirm Order
                    </button>
                </div>
                
                <!-- Caja de órdenes -->
                <div class="orders-box">
                    <h2>My Orders</h2>

                    <!-- Aquí se muestran las órdenes -->
                    <div id="orders-list" class="orders-list"></div>
                </div>
            </aside>
        </div>
    `;

    // ---------------- EVENTOS ----------------

    // Evento para cerrar sesión
    document.getElementById("logout-btn").addEventListener("click", () => {
        // Elimina el usuario de la sesión
        AuthService.logout();

        // Redirige al login
        navigateTo("/login");
    });

    // Evento para confirmar el pedido
    document.getElementById("checkout-btn").addEventListener("click", handleCheckout);

    // ---------------- CARGA INICIAL ----------------

    // Muestra los productos del menú
    renderProducts();

    // Actualiza la vista del carrito
    updateCartUI();

    // Muestra las órdenes del usuario
    renderMyOrders();
}


// Función que renderiza los productos del menú
function renderProducts() {

    // Obtiene los productos guardados
    const products = StorageService.getProducts();

    // Selecciona el contenedor donde se mostrarán
    const productList = document.getElementById("product-list");

    // Convierte cada producto en HTML
    productList.innerHTML = products.map(p => `
        <div class="product-card">
            <img src="${p.image}" alt="${p.name}" class="product-image">

            <div class="product-info">
                <h3>${p.name}</h3>
                <span class="category-badge">${p.category}</span>
                <p class="price">$${p.price}</p>
            </div>

            <!-- Botón para agregar al carrito -->
            <button class="add-to-cart-btn btn-secondary" data-id="${p.id}">
                Add
            </button>
        </div>
    `).join("");

    // Asigna evento a cada botón "Add"
    document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {

            // Obtiene el id del producto
            const id = parseInt(e.target.dataset.id);

            // Busca el producto por id
            const product = products.find(p => p.id === id);

            // Agrega el producto al carrito
            CartService.addItem(product);

            // Actualiza la vista del carrito
            updateCartUI();
        });
    });
}


// Función que actualiza el carrito visualmente
function updateCartUI() {

    // Obtiene los productos del carrito
    const cart = CartService.getCart();

    // Contenedor del carrito
    const cartContainer = document.getElementById("cart-items");

    // Elemento donde se muestra el total
    const totalSpan = document.getElementById("cart-total-amount");

    // Si el carrito está vacío
    if (cart.length === 0) {
        cartContainer.innerHTML = "<p class='empty-msg'>Your cart is empty</p>";
        totalSpan.textContent = "0";
        return;
    }

    // Renderiza los productos del carrito
    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <span>${item.name}</span>
                <small>$${item.price} x ${item.quantity}</small>
            </div>

            <div class="cart-controls">
                <button class="qty-btn" onclick="window.dispatchCartEvent('decrease', ${item.id})">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="window.dispatchCartEvent('increase', ${item.id})">+</button>
                <button class="remove-btn" onclick="window.dispatchCartEvent('remove', ${item.id})">&times;</button>
            </div>
        </div>
    `).join("");

    // Actualiza el total
    totalSpan.textContent = CartService.getTotal();
}


// Función global para manejar eventos inline del HTML
// Se usa porque el archivo es un módulo
window.dispatchCartEvent = (action, id) => {

    // Aumenta cantidad
    if (action === 'increase') CartService.increaseQuantity(id);

    // Disminuye cantidad
    if (action === 'decrease') CartService.decreaseQuantity(id);

    // Elimina el producto
    if (action === 'remove') CartService.removeItem(id);

    // Actualiza la vista
    updateCartUI();
};


// Función que maneja la confirmación del pedido
function handleCheckout() {

    // Obtiene el carrito
    const cart = CartService.getCart();

    // Si el carrito está vacío
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    // Obtiene el usuario actual
    const user = AuthService.getCurrentUser();

    // Obtiene el total
    const total = CartService.getTotal();

    // Crea la orden
    OrderService.createOrder(user.id, cart, total);

    // Limpia el carrito
    CartService.clearCart();

    // Actualiza vistas
    updateCartUI();
    renderMyOrders();

    // Mensaje de éxito
    alert("Order placed successfully!");
}


// Función que muestra las órdenes del usuario
function renderMyOrders() {

    // Obtiene el usuario
    const user = AuthService.getCurrentUser();

    // Obtiene las órdenes del usuario
    const orders = OrderService.getOrdersByUser(user.id);

    // Contenedor de órdenes
    const container = document.getElementById("orders-list");

    // Si no hay órdenes
    if (orders.length === 0) {
        container.innerHTML = "<p class='empty-msg'>No orders yet.</p>";
        return;
    }

    // Muestra las órdenes (la más nueva primero)
    container.innerHTML = [...orders].reverse().map(order => `
        <div class="order-card ${order.status}">
            <div class="order-header">
                <strong>Order #${order.id}</strong>
                <span class="status-badge ${order.status}">
                    ${order.status}
                </span>
            </div>

            <div class="order-details">
                <small>${new Date(order.createdAt).toLocaleString()}</small>
                <p>Total: $${order.total}</p>
            </div>
        </div>
    `).join("");
}



/*Este archivo renderiza el dashboard del usuario en una SPA. Maneja la visualización del menú, 
el carrito de compras y las órdenes del usuario, usando servicios para separar la lógica de negocio y evitando recargar la página. */