import { get, post } from "../services/api.js"; // Importamos dos funciones del archivo de servicios API: "get" para LEER datos del servidor, "post" para GUARDAR datos en el servidor.
import { getLoggedUser } from "../services/auth.js"; // Importamos la función getLoggedUser del servicio de autenticación; esta nos dice quién está actualmente logueado.


let cart = []; // Creamos una variable GLOBAL llamada "cart" (carrito); es un arreglo vacío donde guardaremos los productos que el usuario quiere comprar.


// Función PRINCIPAL que prepara toda la página pública de pedidos; se exporta para usarla desde otros archivos.
export async function setupPublic() { // Definimos setupPublic como async porque va a esperar respuestas del servidor.
  const user = getLoggedUser(); // Obtenemos el usuario que está logueado actualmente.
  if (!user) return; // Si NO hay usuario logueado, salimos de la función (no hacemos nada).


  renderUserInfo(user); // Mostramos la información del usuario (su nombre) en la página.
  await loadMenu(); // Cargamos el menú de productos DESDE EL SERVIDOR y esperamos que termine.
  setupOrderActions(); // Preparamos todos los botones para agregar al carrito y confirmar pedido.
} // Fin de la función setupPublic.


/* =========================
   USER INFO (Información del usuario)
========================= */
function renderUserInfo(user) { // Función que muestra el nombre del usuario logueado en la página.
  const el = document.getElementById("user-name"); // Buscamos un elemento HTML con id "user-name".
  if (el) el.textContent = user.name; // Si existe ese elemento, ponemos ahí el nombre del usuario.
} // Fin de renderUserInfo.


/* =========================
   MENU (Carga y muestra los productos)
========================= */
async function loadMenu() { // Función que carga TODOS los productos del menú desde el servidor.
  const menuContainer = document.getElementById("menu-list"); // Buscamos el contenedor donde mostrar los productos.
  if (!menuContainer) return; // Si no existe ese contenedor, salimos.


  const products = await get("http://localhost:3000/products"); // Hacemos petición GET al servidor para obtener TODOS los productos; esperamos la respuesta.
  menuContainer.innerHTML = ""; // Limpiamos el contenedor borrando todo su contenido anterior.


  products.forEach((product) => { // Recorremos CADA producto del arreglo usando forEach.
    menuContainer.innerHTML += ` // Agregamos la tarjeta HTML de ESTE producto al final del contenedor.
      <div class="product-card"> <!-- Tarjeta visual para mostrar un producto específico. -->
        <img src="${product.image}" alt="${product.name}" class="product-image"> <!-- Imagen del producto usando la URL guardada en su propiedad image. -->
        <h4>${product.name}</h4> <!-- Nombre del producto como título. -->
        <p>${product.category}</p> <!-- Categoría del producto. -->
        <strong>$${product.price}</strong> <!-- Precio en negritas con símbolo $. -->
        <button class="btn-sm btn-primary" data-add-id="${product.id}">Agregar</button> <!-- Botón "Agregar" con atributo data-add-id que guarda el ID único del producto. -->
      </div>
    `; 
  }); 


  menuContainer.addEventListener("click", (e) => { // Agregamos un ESCUCHADOR de clics específicamente al contenedor del menú.
    const btn = e.target.closest("[data-add-id]"); // Buscamos si el elemento clicado (o su ancestro cercano) tiene data-add-id (es botón de agregar).
    if (!btn) return; // Si NO es un botón de agregar, salimos de esta función.


    const productId = btn.dataset.addId; // Extraemos el ID del producto del atributo data-add-id del botón.
    const product = products.find(p => p.id == productId); // BUSCAMOS ese producto en el arreglo "products" usando find().
    addToCart(product); // Llamamos a addToCart pasando el OBJETO COMPLETO del producto encontrado.
  });
} 


/* =========================
   CART (Funciones del carrito)
========================= */
function addToCart(product) { // Función que agrega UN producto al carrito; recibe el objeto completo del producto.
  const exists = cart.find(item => item.id === product.id); // Buscamos si este producto YA existe en el carrito usando find().


  if (exists) { // Si el producto YA estaba en el carrito.
    exists.quantity++; // Solo INCREMENTAMOS la cantidad en 1.
  } else { // Si el producto NO estaba en el carrito.
    cart.push({ ...product, quantity: 1 }); // Creamos una COPIA del producto usando spread operator (...) y le agregamos quantity: 1, luego lo agregamos al carrito.
  } // Fin del if/else.


  renderCart(); // Después de modificar el carrito, lo volvemos a dibujar para mostrar los cambios.
} // Fin de addToCart.


function renderCart() { // Función que muestra/visualiza el contenido actual del carrito.
  const cartContainer = document.getElementById("order-summary"); // Buscamos el contenedor del resumen del carrito.
  const totalEl = document.getElementById("order-total"); // Buscamos el elemento donde mostrar el total.


  if (!cartContainer || !totalEl) return; // Si falta cualquiera de los dos contenedores, salimos.


  cartContainer.innerHTML = ""; // Limpiamos el contenedor del carrito.


  let total = 0; // Variable para ir sumando el total del carrito.


  cart.forEach(item => { // Recorremos cada item del carrito.
    const subtotal = item.price * item.quantity; // Calculamos el subtotal de ESTE item (precio × cantidad).
    total += subtotal; // Sumamos el subtotal al total general.


    cartContainer.innerHTML += ` // Agregamos la línea HTML de ESTE item al carrito.
      <li> <!-- Elemento de lista para mostrar un producto del carrito. -->
        ${item.name} x ${item.quantity} <!-- Nombre del producto y su cantidad. -->
        <strong>$${subtotal}</strong> <!-- Subtotal de este producto en negritas. -->
      </li>
    `; 
  }); 


  totalEl.textContent = `$${total}`; // Mostramos el total final en el elemento correspondiente.
} 


/* =========================
   ORDER (Confirmar pedido)
========================= */
function setupOrderActions() { // Función que prepara el botón de confirmar pedido.
  const btn = document.getElementById("confirm-order"); // Buscamos el botón con id "confirm-order".
  if (!btn) return; // Si no existe, salimos.


  btn.addEventListener("click", async () => { // Agregamos un escuchador de clics al botón; es async porque hará peticiones al servidor.
    if (cart.length === 0) { // Si el carrito está vacío.
      Swal.fire("Ey", "No has agregado productos", "warning"); // Mostramos alerta de advertencia.
      return; // Salimos sin procesar el pedido.
    } // Fin de validación del carrito.


    const user = getLoggedUser(); // Obtenemos el usuario logueado.


    const order = { // Creamos el OBJETO COMPLETO del pedido que enviaremos al servidor.
      userId: user.id, // ID del usuario que hace el pedido.
      items: cart.map(item => ({ // Transformamos cada item del carrito en el formato que necesita el servidor usando map().
        productId: item.id, // ID del producto.
        name: item.name, // Nombre del producto.
        price: item.price, // Precio unitario.
        quantity: item.quantity // Cantidad.
      })), 
      total: cart.reduce((acc, i) => acc + i.price * i.quantity, 0), // Total calculado sumando precio × cantidad de todos los items.
      status: "pendiente", // Estado inicial del pedido.
      createdAt: new Date().toISOString() // Fecha y hora exacta en formato ISO.
    }; 


    await post("http://localhost:3000/orders", order); // Enviamos el pedido al servidor usando POST y esperamos confirmación.


    Swal.fire("Pedido enviado", "Tu orden está en preparación 🍳", "success"); // Mostramos mensaje de éxito con emoji.


    cart = []; // VACÍAMOS completamente el carrito después del pedido exitoso.
    renderCart(); // Actualizamos la vista del carrito (ahora vacío).
  }); 
} 
/*

"Este código es la página PÚBLICA de un restaurante donde el usuario logueado puede hacer pedidos."

Variables globales: cart = [] guarda los productos seleccionados.
setupPublic(): Verifica usuario → Muestra su nombre → Carga menú → Prepara botones.
renderUserInfo(): Pone el nombre del usuario en un elemento del HTML.
loadMenu(): Trae productos del servidor → Los muestra como tarjetas con imagen → Pone event listener para detectar clics en "Agregar".
addToCart(): Si el producto ya existe, suma 1 a la cantidad; si no, lo agrega con quantity: 1.
renderCart(): Dibuja lista del carrito con subtotales por item y total general.
setupOrderActions(): Prepara botón "Confirmar pedido" → Valida carrito no vacío → Crea objeto order → Lo envía al servidor → Vacía carrito.
Flujo: Usuario logueado → Ve menú con fotos → Clica "Agregar" → Va al carrito → Clica "Confirmar" → Se envía al servidor → Carrito vacío.*/