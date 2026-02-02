import { get, post } from "../services/api.js"; // Importamos dos funciones llamadas get y post desde el archivo de servicios de API; get sirve para LEER datos del servidor, post sirve para GUARDAR datos en el servidor.
import { getLoggedUser } from "../services/auth.js"; // Importamos la función getLoggedUser del servicio de autenticación; esta función nos dice quién está actualmente logueado en la aplicación.


let cart = []; // Creamos una variable global llamada cart (carrito); es un arreglo vacío donde vamos a guardar los productos que el usuario selecciona para comprar.


// Exportamos la función setupOrders para poder usarla desde otros archivos; esta función prepara todo el sistema de pedidos.
export async function setupOrders() { // Definimos la función setupOrders; es async porque va a esperar respuestas del servidor.
  await loadMenu(); // Llamamos a la función loadMenu y esperamos (await) a que termine de cargar el menú de productos desde el servidor.
  setupCartActions(); // Después de cargar el menú, llamamos a setupCartActions para preparar todos los botones de "Agregar al carrito" y "Confirmar pedido".
} // Fin de la función setupOrders.


async function loadMenu() { // Función privada (no se exporta) que se encarga de cargar y mostrar el menú de productos desde el servidor.
  const menuContainer = document.getElementById("menu-container"); // Buscamos en el HTML un elemento con id "menu-container" donde vamos a mostrar los productos.
  if (!menuContainer) return; // Si no encontramos ese contenedor, salimos de la función para evitar errores.


  const products = await get("http://localhost:3000/menu"); // Hacemos una petición GET al servidor para obtener TODOS los productos del menú; esperamos la respuesta y la guardamos en products (un arreglo de objetos).
  menuContainer.innerHTML = ""; // Limpiamos el contenedor del menú borrando todo su contenido HTML anterior.


  products.forEach(product => { // Recorremos cada producto del arreglo usando forEach; para cada producto ejecutamos el siguiente código.
    menuContainer.innerHTML += ` // Agregamos al final del contenedor HTML la tarjeta de este producto específico.
      <div class="menu-card"> <!-- Tarjeta visual para mostrar un producto del menú. -->
        <h3>${product.name}</h3> <!-- Título con el nombre del producto. -->
        <p>${product.description}</p> <!-- Descripción/parrafo del producto. -->
        <strong>$${product.price}</strong> <!-- Precio del producto en negritas con símbolo de dólar. -->
        <button data-add-id="${product.id}">Agregar</button> <!-- Botón "Agregar" con un atributo data-add-id que contiene el ID único de este producto. -->
      </div>
    `; // Fin del HTML de la tarjeta del producto.
  }); // Fin del forEach que recorre todos los productos.
} // Fin de la función loadMenu.


function setupCartActions() { // Función que prepara todos los eventos de clics para los botones del carrito.
  document.addEventListener("click", async (e) => { // Agregamos un escuchador de clics a TODO el documento; cuando cualquier botón se haga clic, se ejecuta esto.
    const addBtn = e.target.closest("[data-add-id]"); // Buscamos si el elemento clicado (o su ancestro más cercano) tiene el atributo data-add-id (es un botón de agregar producto).
    const orderBtn = e.target.closest("#confirm-order"); // Buscamos si el elemento clicado (o su ancestro más cercano) es el botón con id "confirm-order".


    if (addBtn) { // Si se hizo clic en un botón de agregar producto.
      await addToCart(addBtn.dataset.addId); // Llamamos a addToCart pasando el ID del producto que está guardado en el atributo data-add-id del botón.
    } // Fin del if para botones de agregar.


    if (orderBtn) { // Si se hizo clic en el botón de confirmar pedido.
      await confirmOrder(); // Llamamos a la función confirmOrder para procesar el pedido completo.
    } // Fin del if para botón de confirmar.
  }); // Fin del addEventListener del documento.
} // Fin de la función setupCartActions.


async function addToCart(productId) { // Función que agrega un producto al carrito; recibe el ID del producto como parámetro.
  const product = await get(`http://localhost:3000/menu/${productId}`); // Hacemos una petición GET al servidor para obtener los detalles completos de ESTE producto específico usando su ID.


  const existing = cart.find(item => item.id == product.id); // Buscamos en el carrito si YA existe este producto; find devuelve el primer elemento que cumpla la condición o undefined si no existe.


  if (existing) { // Si el producto YA estaba en el carrito.
    existing.quantity++; // Simplemente aumentamos la cantidad en 1 del producto que ya existía.
  } else { // Si el producto NO estaba en el carrito.
    cart.push({ // Agregamos un nuevo objeto al final del arreglo cart.
      id: product.id, // ID del producto.
      name: product.name, // Nombre del producto.
      price: product.price, // Precio del producto.
      quantity: 1 // Cantidad inicial: 1 unidad.
    }); // Fin del objeto que se agrega al carrito.
  } // Fin del else.


  renderCart(); // Después de modificar el carrito (ya sea agregando o incrementando), volvemos a dibujar/visualizar el carrito actualizado.
} // Fin de la función addToCart.


function renderCart() { // Función que se encarga de mostrar/visualizar el contenido actual del carrito en la pantalla.
  const cartContainer = document.getElementById("cart"); // Buscamos el contenedor HTML donde debe aparecer el carrito.
  if (!cartContainer) return; // Si no existe ese contenedor, salimos de la función.


  if (cart.length === 0) { // Si el carrito está vacío (no hay productos).
    cartContainer.innerHTML = "<p>El carrito está vacío</p>"; // Mostramos un mensaje indicando que el carrito está vacío.
    return; // Salimos de la función porque no hay nada más que mostrar.
  } // Fin del if del carrito vacío.


  cartContainer.innerHTML = ` // Si hay productos, reemplazamos el contenido del carrito por la siguiente lista HTML.
    <ul> <!-- Lista desordenada para mostrar los items del carrito. -->
      ${cart.map(item => ` <!-- Recorremos cada item del carrito con map y generamos el HTML para cada uno. -->
        <li> <!-- Elemento de lista para un producto específico del carrito. -->
          ${item.name} x ${item.quantity} — $${item.price * item.quantity} <!-- Mostramos: nombre, cantidad, guión, y precio total (precio unitario × cantidad). -->
        </li>
      `).join("")} <!-- map genera un arreglo de strings HTML; join("") los une en un solo string sin separadores. -->
    </ul>
    <strong>Total: $${calculateTotal()}</strong> <!-- Mostramos el total general del carrito llamando a calculateTotal(). -->
  `; // Fin del HTML del carrito.
} // Fin de la función renderCart.


function calculateTotal() { // Función que calcula el precio TOTAL del carrito sumando todos los productos.
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0); // Usamos reduce: empezamos con 0, para cada item sumamos (precio × cantidad), devolvemos el total final.
} // Fin de la función calculateTotal.


async function confirmOrder() { // Función que procesa y envía el pedido completo al servidor.
  const user = getLoggedUser(); // Obtenemos el usuario que está logueado actualmente.


  if (!user) { // Si NO hay ningún usuario logueado.
    Swal.fire("Error", "Debes iniciar sesión", "error"); // Mostramos una alerta indicando que debe iniciar sesión primero.
    return; // Salimos de la función sin procesar el pedido.
  } // Fin de la validación del usuario.


  if (cart.length === 0) { // Si el carrito está vacío.
    Swal.fire("Ups", "El carrito está vacío", "warning"); // Mostramos alerta indicando que no hay productos para pedir.
    return; // Salimos de la función.
  } // Fin de la validación del carrito.


  const order = { // Creamos un objeto que representa el pedido completo que vamos a enviar al servidor.
    userId: user.id, // ID del usuario que está haciendo el pedido.
    items: cart, // Todos los productos que están actualmente en el carrito.
    total: calculateTotal(), // Total calculado del pedido.
    status: "pendiente", // Estado inicial del pedido: pendiente (recién creado).
    createdAt: new Date().toISOString() // Fecha y hora exacta en que se creó el pedido, formateada como string ISO.
  }; // Fin del objeto order.


  await post("http://localhost:3000/orders", order); // Enviamos el objeto order al servidor usando POST para guardarlo en la base de datos de pedidos.


  Swal.fire("Pedido enviado", "Gracias por tu compra", "success"); // Mostramos mensaje de éxito confirmando que el pedido fue enviado.


  cart = []; // Vaciamos completamente el carrito después de enviar el pedido exitosamente.
  renderCart(); // Volvemos a dibujar el carrito (ahora vacío) para actualizar la vista.
} // Fin de la función confirmOrder.

/*
Este código crea un sistema completo de pedidos/restaurante:

Importa funciones para comunicarse con el servidor y saber quién está logueado.
setupOrders() es la función principal que carga el menú y prepara los botones.
loadMenu() trae todos los productos del servidor y los muestra como tarjetas con botón "Agregar".
setupCartActions() escucha TODOS los clics en la página y detecta si son botones de agregar o confirmar.
addToCart() busca el producto por ID, si ya existe lo incrementa, si no lo agrega con cantidad 1, y actualiza la vista.
renderCart() dibuja el carrito: si está vacío muestra mensaje, si no lista todos los items con subtotales y total.
calculateTotal() suma todos los precios × cantidades del carrito.
confirmOrder() valida usuario y carrito, crea el objeto pedido, lo envía al servidor, vacía el carrito y muestra éxito.*/