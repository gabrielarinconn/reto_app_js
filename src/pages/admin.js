import { get, update } from "../services/api.js"; // Importamos DOS funciones del servicio API: "get" para LEER órdenes del servidor, "update" para ACTUALIZAR el estado de las órdenes.


const ORDER_STATUS = ["pendiente", "preparando", "listo", "entregado"]; // Creamos una CONSTANTE con arreglo que contiene TODOS los estados posibles de una orden; sirve para generar las opciones del select.


// Función PRINCIPAL que prepara el DASHBOARD del administrador; se exporta para usarla desde main.js.
export async function setupDashboard() { // Definimos setupDashboard como async porque va a esperar datos del servidor.
  await loadOrders(); // Llamamos a loadOrders y ESPERAMOS que termine de cargar y mostrar todas las órdenes en la tabla.
} // Fin de setupDashboard.


async function loadOrders() { // Función que CARGA todas las órdenes del servidor y las muestra en una TABLA HTML.
  const tableBody = document.getElementById("orders-table"); // Buscamos el <tbody> de la tabla donde van las filas de órdenes (id="orders-table").
  if (!tableBody) return; // Si NO existe la tabla, salimos para evitar errores.


  const orders = await get("http://localhost:3000/orders"); // Hacemos petición GET al servidor para obtener TODAS las órdenes; esperamos la respuesta en el arreglo "orders".
  tableBody.innerHTML = ""; // LIMPIAMOS el cuerpo de la tabla borrando todo su contenido anterior.


  orders.forEach(order => { // Recorremos CADA orden del arreglo usando forEach; para cada orden generamos UNA FILA de tabla.
    tableBody.innerHTML += ` // Agregamos al final del tbody la fila HTML de ESTA orden específica.
      <tr> <!-- NUEVA FILA de la tabla para mostrar una orden. -->
        <td>#${order.id}</td> <!-- COLUMNA 1: Número de orden con # delante (ej: #123). -->
        <td>${order.userId}</td> <!-- COLUMNA 2: ID del usuario que hizo la orden. -->
        <td>${renderItems(order.items)}</td> <!-- COLUMNA 3: Lista de productos de la orden (llamamos función renderItems). -->
        <td>$${order.total}</td> <!-- COLUMNA 4: Total de la orden con símbolo $. -->
        <td> <!-- COLUMNA 5: Selector para CAMBIAR el estado de la orden. -->
          <select data-status-id="${order.id}"> <!-- Select con atributo data-status-id que guarda el ID de ESTA orden. -->
            ${ORDER_STATUS.map(status => ` <!-- Recorremos TODOS los estados posibles con map() para crear las opciones. -->
              <option value="${status}" ${status === order.status ? "selected" : ""}> <!-- OPCIÓN del select: -->
                                                                               // - value="${status}": valor que se envía al servidor
                                                                               // - ${status === order.status ? "selected" : ""}: operador ternario que pone "selected" SOLO si este estado coincide con el actual
                ${status} <!-- Texto visible de la opción (ej: "pendiente", "preparando", etc.). -->
              </option>
            `).join("")} <!-- map() genera arreglo de strings; join("") los une en UN string sin separadores. -->
          </select>
        </td>
        <td>${new Date(order.createdAt).toLocaleString()}</td> <!-- COLUMNA 6: Fecha/hora de creación formateada para el usuario (ej: "1/2/2026, 3:17 PM"). -->
      </tr> <!-- Cierre de la fila de esta orden. -->
    `; 
  }); 


  setupStatusChange(); // DESPUÉS de dibujar todas las filas, preparamos los event listeners para cambiar estados.
} 


function renderItems(items) { // Función AUXILIAR que convierte un arreglo de items en HTML de lista para mostrar en la tabla.
  return ` // Devuelve un string HTML con lista desordenada.
    <ul> <!-- Lista HTML para mostrar los productos de la orden. -->
      ${items.map(item => `<li>${item.name} x ${item.quantity}</li>`).join("")} <!-- Recorremos cada item: nombre + cantidad (ej: "Hamburguesa x 2"), los unimos y mostramos en <li>. -->
    </ul>
  `; 
} 


function setupStatusChange() { // Función que PREPARA todos los selects para que funcionen al cambiar el estado de una orden.
  document.querySelectorAll("[data-status-id]").forEach(select => { // Buscamos TODOS los elementos que tienen data-status-id (todos los selects de todas las filas) y los recorremos.
    select.addEventListener("change", async (e) => { // Para CADA select, agregamos un escuchador del evento "change" (cuando el usuario cambia la opción).
      const orderId = e.target.dataset.statusId; // Extraemos el ID de la orden del atributo data-status-id del select.
      const newStatus = e.target.value; // Obtenemos el NUEVO estado seleccionado por el usuario.


      await update("http://localhost:3000/orders", orderId, { // Llamamos a update del servicio API para CAMBIAR el estado en el servidor.
        status: newStatus // Enviamos SOLO el nuevo estado; el servidor sabe qué orden actualizar por el orderId.
      }); 


      Swal.fire("Actualizado", `Estado: ${newStatus}`, "success"); // Mostramos alerta de éxito confirmando el cambio con SweetAlert.
    }); 
  }); 
} 

/*
"Este código crea el DASHBOARD del ADMINISTRADOR para gestionar órdenes de restaurante."

Importa get (leer órdenes) y update (cambiar estados).

ORDER_STATUS: Arreglo constante con los 4 estados posibles del flujo de pedidos.

setupDashboard(): Función principal que llama a loadOrders().

loadOrders():

Trae TODAS las órdenes del servidor

Genera UNA FILA por orden con: #orden, usuario, items, total, SELECT de estado, fecha

El SELECT usa ORDER_STATUS.map() + operador ternario para marcar el estado actual como selected

Llama setupStatusChange() al final

renderItems(): Convierte items en lista HTML para la columna de productos.

setupStatusChange(): Para CADA select de cada fila:

Escucha el evento change

Toma orderId del data-status-id y newStatus del value

Llama update() al servidor

Muestra alerta de éxito

Flujo: Carga tabla → Admin cambia select → Se actualiza servidor automáticamente → Alerta confirma cambio.*/