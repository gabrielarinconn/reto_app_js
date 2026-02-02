import { AuthService } from "../services/auth.js"; // Importamos (traemos) el servicio de autenticación, que se encarga de cosas como saber quién está logueado o cerrar sesión.
import { OrderService } from "../services/orders.js"; // Importamos el servicio de órdenes, que sabe obtener, guardar y actualizar los pedidos.
import { navigateTo } from "../main.js"; // Importamos la función que nos permite cambiar de pantalla dentro de la aplicación (por ejemplo, ir al login o al dashboard).


// Definimos una función llamada renderAdminDashboard que se exporta para poder usarla en otros archivos.
export function renderAdminDashboard(container) { // Esta función recibe un "container", que es un elemento del HTML donde vamos a dibujar toda la vista del admin.
    const user = AuthService.getCurrentUser(); // Le pedimos al servicio de autenticación el usuario que está actualmente logueado y lo guardamos en la constante "user".


    container.innerHTML = ` // Cambiamos el contenido HTML interno del contenedor por todo el siguiente bloque de texto (plantilla) que es nuestro dashboard.
        <header class="navbar admin"> <!-- Creamos el encabezado de la página, con la barra de navegación especial para el administrador. -->
            <div class="brand">Riwi Eats [ADMIN]</div> <!-- Mostramos el nombre de la app y aclaramos que es la zona de ADMIN. -->
            <nav> <!-- Sección de navegación dentro del header. -->
                <span>Hello, ${user.name}</span> <!-- Mostramos un saludo usando el nombre del usuario que obtuvimos antes. -->
                <button id="logout-btn" class="btn-sm">Logout</button> <!-- Botón pequeño para cerrar sesión, con un id para poder escucharlo con JavaScript. -->
            </nav>
        </header>
        
        <div class="dashboard-container"> <!-- Contenedor principal del dashboard, donde irá el contenido administrativo. -->
            <div class="admin-header"> <!-- Encabezado de la sección de administración de órdenes. -->
                <h2>Manage Orders</h2> <!-- Título que indica que aquí se gestionan los pedidos. -->
                <div class="filters"> <!-- Contenedor para los filtros que se aplican a la lista de órdenes. -->
                    <label>Filter by Status:</label> <!-- Etiqueta que explica que el siguiente control sirve para filtrar por estado. -->
                    <select id="status-filter"> <!-- Lista desplegable para elegir el estado por el que queremos filtrar las órdenes. -->
                        <option value="all">All</option> <!-- Opción para ver todas las órdenes sin filtrar. -->
                        <option value="pending">Pending</option> <!-- Opción para ver solo las órdenes en estado "pending" (pendiente). -->
                        <option value="preparando">Preparing</option> <!-- Opción para ver solo las órdenes en estado "preparando". -->
                        <option value="listo">Ready</option> <!-- Opción para ver solo las órdenes en estado "listo" (listas). -->
                        <option value="entregado">Delivered</option> <!-- Opción para ver solo las órdenes en estado "entregado". -->
                    </select>
                </div>
            </div>
            
            <div id="admin-orders-list" class="admin-orders-grid">Loading...</div> <!-- Contenedor donde se van a dibujar las tarjetas de cada pedido; al inicio muestra "Loading..." mientras se carga la info. -->
        </div>
    `; // Fin del texto HTML que se inserta en el contenedor.


    document.getElementById("logout-btn").addEventListener("click", () => { // Buscamos el botón de logout por su id y le agregamos un "escuchador" para el evento click.
        AuthService.logout(); // Cuando se hace clic, llamamos al servicio de autenticación para cerrar la sesión del usuario.
        navigateTo("/login"); // Luego redirigimos a la pantalla de login usando la función de navegación.
    });


    const filterSelect = document.getElementById("status-filter"); // Guardamos en una constante la referencia al elemento select del filtro de estado.
    filterSelect.addEventListener("change", (e) => { // Le agregamos un "escuchador" al select para detectar cuando cambie el valor seleccionado.
        renderOrders(e.target.value); // Cuando cambia, llamamos a la función renderOrders pasando el valor elegido (por ejemplo "pending", "listo", etc.).
    });


    renderOrders(); // Llamamos una primera vez a renderOrders sin filtro específico, para que al cargar la página se vean todas las órdenes.
} // Fin de la función renderAdminDashboard.


function renderOrders(filter = "all") { // Definimos la función renderOrders, que se encarga de dibujar las órdenes. Tiene un parámetro "filter" que por defecto es "all".
    const allOrders = OrderService.getAllOrders(); // Le pedimos al servicio de órdenes que nos devuelva todas las órdenes almacenadas.
    let orders = allOrders; // Creamos una variable "orders" y por ahora le asignamos todas las órdenes, sin filtrar.


    if (filter !== "all") { // Si el filtro NO es "all" (es decir, si el usuario eligió un estado específico).
        orders = allOrders.filter(o => o.status === filter); // Filtramos el arreglo de todas las órdenes para quedarnos solo con las que tengan el estado indicado.
    }


    const container = document.getElementById("admin-orders-list"); // Obtenemos el contenedor HTML donde vamos a mostrar la lista de órdenes.


    if (orders.length === 0) { // Si después de filtrar no hay ninguna orden (el arreglo está vacío).
        container.innerHTML = "<p>No orders found.</p>"; // Cambiamos el contenido del contenedor para mostrar un mensaje de que no se encontraron órdenes.
        return; // Salimos de la función aquí mismo porque no hay nada más que dibujar.
    }


    // Ordenamos las órdenes para que las más recientes aparezcan primero.
    orders.sort((a, b) => b.id - a.id); // Usamos sort para ordenar el arreglo comparando los ids; se resta el id de b menos el id de a, dejando los ids más grandes arriba (como si fueran más recientes).


    container.innerHTML = orders.map(order => ` // Reemplazamos el contenido del contenedor por el resultado de transformar cada orden en un bloque HTML.
        <div class="admin-order-card"> <!-- Tarjeta individual que representa una orden específica. -->
            <div class="order-header"> <!-- Encabezado de la tarjeta de orden. -->
                <h3>Order #${order.id}</h3> <!-- Título que muestra el número de la orden usando su id. -->
                <span class="status-badge ${order.status}">${order.status}</span> <!-- Etiqueta visual que muestra el estado de la orden y agrega una clase con el estado para estilizar con CSS. -->
            </div>
            <p><strong>User ID:</strong> ${order.userId}</p> <!-- Línea que muestra el ID del usuario que hizo la orden. -->
            <p><strong>Total:</strong> $${order.total}</p> <!-- Línea que muestra el total a pagar de la orden. -->
            <ul class="order-items-list"> <!-- Lista de los productos que incluye la orden. -->
                ${order.items.map(i => `<li>${i.name} x ${i.quantity}</li>`).join("")} <!-- Recorremos cada item de la orden y generamos un <li> con el nombre del producto y la cantidad; luego unimos todos los <li> en un solo texto. -->
            </ul>
            
            <div class="order-actions"> <!-- Contenedor para los botones de acción de la orden (cambiar estado). -->
                ${renderStatusButtons(order)} <!-- Insertamos el HTML que genera la función renderStatusButtons según el estado actual de la orden. -->
            </div>
        </div>
    `).join(""); // Después de mapear cada orden a su tarjeta HTML, unimos todas las tarjetas en un solo string sin separadores y lo asignamos al innerHTML del contenedor.
} // Fin de la función renderOrders.


function renderStatusButtons(order) { // Definimos la función que se encarga de construir el botón adecuado según el estado actual de una orden.
    // pending -> preparando -> listo -> entregado
    const current = order.status; // Guardamos el estado actual de la orden en una constante para trabajar más cómodo.
    let nextAction = ""; // Variable donde guardaremos el próximo estado al que queremos pasar la orden.
    let btnLabel = ""; // Variable donde guardaremos el texto que aparecerá en el botón.


    if (current === "pending") { // Si la orden está en estado "pending" (pendiente).
        nextAction = "preparando"; // El siguiente estado será "preparando".
        btnLabel = "Mark as Preparing"; // El texto del botón indicará que se va a marcar como "preparando".
    } else if (current === "preparando") { // Si la orden está en estado "preparando".
        nextAction = "listo"; // El siguiente paso será "listo".
        btnLabel = "Mark as Ready"; // El botón dirá "Mark as Ready".
    } else if (current === "listo") { // Si la orden está en estado "listo".
        nextAction = "entregado"; // El siguiente estado será "entregado".
        btnLabel = "Mark as Delivered"; // El botón dirá "Mark as Delivered".
    } else { // Si la orden ya está en cualquier otro estado (en nuestro flujo, significa que ya está "entregado").
        return "<span class='completed-text'>Order Completed</span>"; // No devolvemos un botón, sino un texto que dice que la orden ya fue completada.
    }


    return `<button class="status-btn" onclick="window.updateStatus(${order.id}, '${nextAction}')">${btnLabel}</button>`; // Si todavía puede avanzar de estado, devolvemos un botón con clase "status-btn" y un evento onclick que llama a window.updateStatus con el id de la orden y el siguiente estado.
} // Fin de la función renderStatusButtons.


window.updateStatus = (orderId, newStatus) => { // Creamos una función global en el objeto window llamada updateStatus, para que pueda ser llamada desde el HTML (onclick).
    OrderService.updateOrderStatus(orderId, newStatus); // Usamos el servicio de órdenes para actualizar el estado de la orden con ese id al nuevo estado que recibimos.
  
    const filter = document.getElementById("status-filter").value; // Obtenemos el filtro que el usuario tiene seleccionado actualmente para no perderlo.
    renderOrders(filter); // Volvemos a llamar a renderOrders usando ese filtro, para que la lista de pedidos se refresque con la información actualizada.
}; // Cerramos la función flecha y la asignación a window.updateStatus.



window.renderOrders = renderOrders; // También exponemos la función renderOrders en el objeto window, por si en otro lugar necesitamos volver a dibujar las órdenes desde fuera de este archivo (por ejemplo, desde la consola o otro script).

/*Este archivo construye la pantalla del administrador que gestiona los pedidos.
Primero importa servicios que manejan la autenticación y las órdenes, y una función para navegar entre pantallas.
La función renderAdminDashboard mete dentro de un contenedor todo el HTML del dashboard: el header con el saludo y el botón de logout, y la zona donde se van a ver y filtrar las órdenes.
Se agregan eventos: uno para cerrar sesión y otro para detectar cuando se cambia el filtro del select.
La función renderOrders se encarga de traer todas las órdenes, filtrarlas por estado si hace falta, ordenarlas y convertir cada una en una tarjeta HTML.
La función renderStatusButtons decide qué botón mostrar según el estado actual del pedido y define el siguiente paso del flujo (pending → preparando → listo → entregado).
Finalmente, se define window.updateStatus, que es la función que realmente cambia el estado en el servicio y vuelve a dibujar la lista con los datos actualizados.*/