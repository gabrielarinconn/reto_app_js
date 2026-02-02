import db from "../db.json"; // Importamos el ARCHIVO JSON que contiene los datos INICIALES de usuarios, productos y órdenes (base de datos estática).


// Creamos un OBJETO CONSTANTE llamado KEYS que define TODAS las CLAVES que usaremos en localStorage para organizar los datos.
const KEYS = { // Cada propiedad es una CLAVE única que identificará un tipo de dato en localStorage.
    USERS: "users", // Clave para GUARDAR/LEER todos los usuarios.
    PRODUCTS: "products", // Clave para GUARDAR/LEER todos los productos del menú.
    ORDERS: "orders", // Clave para GUARDAR/LEER todas las órdenes/pedidos.
    SESSION: "loggedUser", // Clave para GUARDAR/LEER el usuario que está actualmente logueado.
}; // Fin del objeto KEYS.


// Creamos y EXPORTAMOS StorageService: el "cerebro" que gestiona TODOS los datos usando localStorage.
export const StorageService = { // Objeto con 12 métodos para inicializar, leer, crear y actualizar datos.
    
    // ===== INICIALIZAR BASE DE DATOS LOCAL =====
    init() { // Función que SE EJECUTA UNA SOLA VEZ al cargar la app para poblar localStorage con datos iniciales.
        if (!localStorage.getItem(KEYS.USERS)) { // VERIFICAMOS si YA existen usuarios en localStorage.
            localStorage.setItem(KEYS.USERS, JSON.stringify(db.users)); // Si NO existen, CARGAMOS los usuarios iniciales del archivo JSON.
        } // Si ya existen, NO hacemos nada (no sobrescribimos datos del usuario).
        
        if (!localStorage.getItem(KEYS.PRODUCTS)) { // VERIFICAMOS si YA existen productos.
            localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(db.products)); // CARGAMOS productos iniciales del JSON.
        }
        
        if (!localStorage.getItem(KEYS.ORDERS)) { // VERIFICAMOS si YA existen órdenes.
            localStorage.setItem(KEYS.ORDERS, JSON.stringify(db.orders)); // CARGAMOS órdenes iniciales del JSON.
        } // Nota: SESSION no se inicializa porque empieza vacía (nadie logueado).
    }, // Fin de init.


    // ===== USUARIOS =====
    getUsers() { // Función que DEVUELVE TODOS los usuarios guardados en localStorage.
        return JSON.parse(localStorage.getItem(KEYS.USERS) || "[]"); // LEEMOS usuarios; si no existen devolvemos array vacío []; JSON.parse convierte string→objeto.
    }, // Fin de getUsers.


    getUserByEmail(email) { // Función que BUSCA Y DEVUELVE un usuario específico POR SU EMAIL.
        const users = this.getUsers(); // PRIMERO obtenemos TODOS los usuarios.
        return users.find((u) => u.email === email); // BUSCAMOS el primero cuyo email coincida EXACTAMENTE; devuelve usuario O undefined.
    }, // Fin de getUserByEmail.


    // ===== PRODUCTOS =====
    getProducts() { // Función SIMPLE que devuelve TODOS los productos del menú.
        return JSON.parse(localStorage.getItem(KEYS.PRODUCTS) || "[]"); // Igual que getUsers pero para productos.
    }, // Fin de getProducts.


    // ===== ÓRDENES (PEDIDOS) =====
    getOrders() { // Función que devuelve TODAS las órdenes guardadas.
        return JSON.parse(localStorage.getItem(KEYS.ORDERS) || "[]"); // LEEMOS todas las órdenes.
    }, // Fin de getOrders.


    saveOrder(order) { // Función que AGREGA una NUEVA orden al final de la lista.
        const orders = this.getOrders(); // Obtenemos la lista actual de órdenes.
        orders.push(order); // AGREGAMOS la nueva orden al FINAL del array.
        localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders)); // GUARDAMOS el array actualizado en localStorage.
    }, // Fin de saveOrder.


    updateOrder(updatedOrder) { // Función que ACTUALIZA una orden existente.
        const orders = this.getOrders(); // Obtenemos todas las órdenes.
        const index = orders.findIndex((o) => o.id === updatedOrder.id); // BUSCAMOS la POSICIÓN (índice) de la orden por su ID único.
        
        if (index !== -1) { // Si ENCONTRAMOS la orden (index NO es -1).
            orders[index] = updatedOrder; // REEMPLAZAMOS la orden antigua por la actualizada EN ESE índice.
            localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders)); // GUARDAMOS el array actualizado.
        } // Si no existe (index === -1), NO hacemos nada.
    }, // Fin de updateOrder.


    // ===== SESIÓN (USUARIO LOGUEADO) =====
    getSession() { // Función que DEVUELVE el usuario actualmente logueado.
        return JSON.parse(localStorage.getItem(KEYS.SESSION)); // LEEMOS la sesión; si no existe devuelve null.
    }, // Fin de getSession.


    setSession(user) { // Función que GUARDA un usuario como SESIÓN ACTIVA.
        localStorage.setItem(KEYS.SESSION, JSON.stringify(user)); // CONVERTIMOS usuario a JSON y lo guardamos.
    }, // Fin de setSession.


    clearSession() { // Función que ELIMINA la sesión activa (cierra sesión).
        localStorage.removeItem(KEYS.SESSION); // BORRAMOS completamente la clave "loggedUser" de localStorage.
    }, // Fin de clearSession.
}; // Fin del objeto StorageService.

//StorageService es el 'gestor maestro' de datos usando localStorage + datos iniciales de db.json."