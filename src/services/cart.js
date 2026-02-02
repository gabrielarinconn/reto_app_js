const CART_KEY = "cart"; // Creamos una CONSTANTE que guarda el NOMBRE de la clave que usaremos en localStorage; siempre será "cart" para encontrar el carrito.


// Creamos y EXPORTAMOS un OBJETO llamado CartService con TODAS las funciones para manejar el carrito de compras.
export const CartService = { // Definimos CartService como objeto literal con 8 métodos para gestionar el carrito usando localStorage.
    
    // ===== OBTENER CARRITO (leer del localStorage) =====
    getCart() { // Función que DEVUELVE el carrito completo desde localStorage.
        return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); // LEEMOS de localStorage usando CART_KEY ("cart"); si no existe devolvemos arreglo vacío "[]"; JSON.parse convierte el string JSON a objeto JS.
    }, // Fin de getCart.


    // ===== AGREGAR ÍTEM AL CARRITO =====
    addItem(product) { // Función que agrega UN producto al carrito; recibe el objeto "product".
        const cart = this.getCart(); // PRIMERO obtenemos el carrito actual desde localStorage.
        
        // Check if item exists to just increase quantity (optional, but good UX)
        // For simplicity based on prompt requirements, we can just push pending clarity,
        // but I'll implement basic quantity logic for a better app.
        const existingItem = cart.find((item) => item.id === product.id); // BUSCAMOS si este producto YA existe en el carrito usando find() por ID.
        
        if (existingItem) { // Si el producto YA ESTÁ en el carrito.
            existingItem.quantity = (existingItem.quantity || 1) + 1; // INCREMENTAMOS la cantidad: si no tenía quantity le ponemos 1+1=2, si ya tenía le sumamos 1.
        } else { // Si el producto NO está en el carrito.
            cart.push({ ...product, quantity: 1 }); // AGREGAMOS nuevo objeto: COPIA del producto (spread operator ...) + quantity: 1.
        } // Fin del if/else.
        
        this.saveCart(cart); // GUARDAMOS el carrito actualizado en localStorage.
    }, // Fin de addItem.


    // ===== ELIMINAR ÍTEM DEL CARRITO =====
    removeItem(productId) { // Función que ELIMINA un producto del carrito por su ID.
        let cart = this.getCart(); // Obtenemos carrito actual.
        cart = cart.filter((item) => item.id !== productId); // FILTER: creamos NUEVO arreglo SIN el producto que coincida con ese ID.
        this.saveCart(cart); // Guardamos el carrito sin ese producto.
    }, // Fin de removeItem.


    // ===== AUMENTAR CANTIDAD =====
    increaseQuantity(productId) { // Función para AUMENTAR en 1 la cantidad de un producto específico.
        const cart = this.getCart(); // Obtenemos carrito.
        const item = cart.find((i) => i.id === productId); // BUSCAMOS el producto por ID.
        
        if (item) { // Si encontramos el producto.
            item.quantity = (item.quantity || 1) + 1; // Aumentamos cantidad (si no tenía, empezamos en 1+1=2).
            this.saveCart(cart); // Guardamos cambios.
        } // Si no existe, no hacemos nada.
    }, // Fin de increaseQuantity.


    // ===== DISMINUIR CANTIDAD =====
    decreaseQuantity(productId) { // Función para DISMINUIR en 1 la cantidad de un producto.
        const cart = this.getCart(); // Obtenemos carrito.
        const item = cart.find((i) => i.id === productId); // Buscamos producto.
        
        if (item) { // Si existe.
            if (item.quantity > 1) { // Si tiene MÁS de 1 unidad.
                item.quantity -= 1; // RESTAMOS 1 a la cantidad.
            } else { // Si tiene exactamente 1 unidad.
                // Remove if 1
                return this.removeItem(productId); // ELIMINAMOS completamente el producto del carrito.
            } // Fin del if/else de cantidad.
            this.saveCart(cart); // Guardamos el carrito actualizado.
        } // Fin del if del item.
    }, // Fin de decreaseQuantity.


    // ===== VACIAR CARRITO COMPLETO =====
    clearCart() { // Función para BORRAR todo el carrito.
        localStorage.removeItem(CART_KEY); // ELIMINAMOS la clave "cart" completa de localStorage (carrito vacío).
    }, // Fin de clearCart.


    // ===== FUNCIÓN INTERNA: GUARDAR CARRITO =====
    saveCart(cart) { // Función AUXILIAR privada que guarda CUALQUIER carrito en localStorage.
        localStorage.setItem(CART_KEY, JSON.stringify(cart)); // CONVERTIMOS el objeto carrito a string JSON y lo guardamos con la clave "cart".
    }, // Fin de saveCart.


    // ===== CALCULAR TOTAL DEL CARRITO =====
    getTotal() { // Función que CALCULA el precio TOTAL de todo el carrito.
        const cart = this.getCart(); // Obtenemos carrito actual.
        return cart.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0); // REDUCE: empezamos en 0, sumamos precio × cantidad de cada item.
    }, // Fin de getTotal.
}; // Fin del objeto CartService.


//"CartService es un objeto con 8 métodos CRUD + total para gestionar carrito usando localStorage del navegador."