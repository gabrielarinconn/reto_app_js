import { AuthService } from "../services/auth.js"; // Importamos (traemos) el servicio de autenticación; este servicio sabe quién está logueado, permite cerrar sesión, etc.
import { OrderService } from "../services/orders.js"; // Importamos el servicio que maneja las órdenes/pedidos; nos permite obtener pedidos del usuario.
import { navigateTo } from "../main.js";             // Importamos la función que nos deja navegar/cambiar de pantalla dentro de la aplicación SPA.


// Exportamos la función para poder usarla en otros archivos.
export function renderProfile(container) {           // Definimos la función renderProfile; recibe un "container", que es el elemento HTML donde dibujaremos el perfil del usuario.
    const user = AuthService.getCurrentUser();       // Le pedimos al servicio de autenticación que nos devuelva el usuario que está actualmente logueado y lo guardamos en la constante user.
    const orders = OrderService.getOrdersByUser(user.id); // Le pedimos al servicio de órdenes todas las órdenes que pertenecen a este usuario, usando su id, y las guardamos en la constante orders.
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0); // Calculamos cuánto ha gastado en total el usuario: usamos reduce para ir sumando el total de cada orden, empezando desde 0.


    container.innerHTML = `                         // Reemplazamos el contenido HTML del contenedor por todo el siguiente bloque de HTML (plantilla de texto).
        <header class="navbar">                     <!-- Encabezado de la página, con la barra de navegación superior. -->
            <div class="brand">Riwi Eats</div>      <!-- Sección donde mostramos el nombre de la aplicación. -->
            <nav>                                   <!-- Zona de navegación dentro del header. -->
                <button onclick="window.navigateTo('/dashboard')" class="btn-text">Back to Dashboard</button> <!-- Botón de texto que al hacer clic llama a window.navigateTo con la ruta '/dashboard' para volver al panel principal. -->
                <button id="logout-btn" class="btn-sm">Logout</button> <!-- Botón pequeño para cerrar sesión, con id para poder engancharle un evento desde JavaScript. -->
            </nav>
        </header>
        
        <div class="profile-container">             <!-- Contenedor general de la sección de perfil. -->
            <div class="profile-card">              <!-- Tarjeta visual donde se muestra la información del usuario. -->
                <div class="profile-avatar">        <!-- Círculo/avatar que muestra la inicial del nombre del usuario. -->
                   ${user.name.charAt(0).toUpperCase()} <!-- Obtenemos la primera letra del nombre del usuario (posición 0) y la convertimos a mayúscula para mostrarla como inicial. -->
                </div>
                <h2>${user.name}</h2>               <!-- Mostramos el nombre completo del usuario como título del perfil. -->
                <p class="role-badge">${user.role}</p> <!-- Mostramos el rol del usuario (por ejemplo, user/admin) dentro de una especie de insignia. -->
                
                <div class="stats-grid">            <!-- Contenedor tipo grid para mostrar estadísticas del usuario. -->
                    <div class="stat-item">         <!-- Primera tarjeta de estadística. -->
                        <span class="stat-value">${orders.length}</span> <!-- Mostramos cuántas órdenes ha hecho el usuario; usamos orders.length que es el número de elementos del arreglo. -->
                        <span class="stat-label">Orders</span> <!-- Etiqueta que indica que el número anterior corresponde a "Orders" (pedidos). -->
                    </div>
                    <div class="stat-item">         <!-- Segunda tarjeta de estadística. -->
                        <span class="stat-value">$${totalSpent.toLocaleString()}</span> <!-- Mostramos el total gastado formateado con separadores de miles usando toLocaleString, y le agregamos el símbolo de dólar delante. -->
                        <span class="stat-label">Total Spent</span> <!-- Etiqueta que indica que esta cifra corresponde al total gastado. -->
                    </div>
                </div>
                
                <div class="profile-details">       <!-- Sección con detalles más específicos del usuario. -->
                    <p><strong>Email:</strong> ${user.email}</p> <!-- Mostramos el correo del usuario en una línea de texto con la etiqueta "Email:". -->
                    <p><strong>User ID:</strong> ${user.id}</p>   <!-- Mostramos el id único del usuario en otra línea, con la etiqueta "User ID:". -->
                </div>
            </div>
        </div>
    `;                                             // Fin del texto HTML que estamos inyectando en el contenedor.


    document.getElementById("logout-btn").addEventListener("click", () => { // Buscamos el botón de logout por su id y le añadimos un "escuchador" para el evento click.
        AuthService.logout();                      // Cuando el usuario hace clic en ese botón, llamamos al servicio de autenticación para cerrar su sesión.
        navigateTo("/login");                      // Después de cerrar sesión, lo llevamos a la pantalla de login usando la función navigateTo con la ruta "/login".
    });                                            
}                                                  


// Ensure navigateTo is available globally for the inline onclick
window.navigateTo = navigateTo;                    // Asignamos la función navigateTo al objeto global window, para que pueda usarse directamente en el HTML (por ejemplo, en el atributo onclick del botón "Back to Dashboard").
/*Cómo explicarlo en el examen (resumen en palabras sencillas que puedes usar):

Este archivo construye la pantalla de perfil del usuario.

Primero importa tres cosas:
Un servicio de autenticación para saber quién está logueado.
Un servicio de órdenes para obtener los pedidos de ese usuario.
Una función para navegar entre pantallas.

Dentro de renderProfile se hace lo siguiente:
Se obtiene el usuario actual.
Se buscan todas las órdenes de ese usuario y se calcula cuánto ha gastado en total usando reduce.
Se rellena el HTML del contenedor con una tarjeta de perfil: muestra la inicial del nombre, el nombre completo, el rol, cuántos pedidos ha hecho, cuánto ha gastado y sus datos (email e id).
En el header hay un botón para volver al dashboard y otro para cerrar sesión.
Luego se agrega un evento al botón de logout para que, cuando se haga clic, cierre la sesión y vaya a la vista de login.
Al final se hace window.navigateTo = navigateTo para que la función de navegación esté disponible de forma global y se pueda llamar desde el atributo onclick del botón en el HTML.*/