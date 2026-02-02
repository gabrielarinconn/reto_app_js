import { StorageService } from "./storage.js"; // Importamos StorageService que se encarga de GUARDAR/LEER órdenes en localStorage del navegador.


// Creamos y EXPORTAMOS un OBJETO llamado OrderService con TODAS las funciones para gestionar pedidos/órdenes.
export const OrderService = { // Definimos OrderService como objeto literal con 5 métodos para crear, leer, filtrar y actualizar órdenes.
    
    // ===== CREAR NUEVA ORDEN =====
    createOrder(userId, items, total) { // Función que CREA una nueva orden; recibe ID del usuario, items del carrito y total a pagar.
        const newOrder = { // Creamos un OBJETO completo que representa la nueva orden con TODOS sus datos.
            id: Date.now(), // GENERAMOS ID único usando la fecha/hora actual en milisegundos (timestamp); garantiza unicidad.
            userId, // ID del usuario que hizo el pedido (shorthand property: userId: userId).
            items, // Array de productos que están en el pedido (viene del carrito).
            total, // Precio total del pedido.
            status: "pending", // ESTADO INICIAL de la orden: "pending" (pendiente, recién creada).
            createdAt: new Date().toISOString(), // FECHA/HORA exacta de creación en formato ISO (ej: "2026-02-01T21:24:00.000Z").
        }; // Fin del objeto newOrder.
        
        StorageService.saveOrder(newOrder); // GUARDAMOS la nueva orden en localStorage usando StorageService.
        return newOrder; // DEVOLVEMOS la orden creada para que quien la llamó pueda usarla inmediatamente.
    }, // Fin de createOrder.


    // ===== OBTENER TODAS LAS ÓRDENES =====
    getAllOrders() { // Función SIMPLE que devuelve TODAS las órdenes guardadas.
        return StorageService.getOrders(); // LEEMOS todas las órdenes desde localStorage y las devolvemos directamente.
    }, // Fin de getAllOrders.


    // ===== FILTRAR ÓRDENES POR USUARIO =====
    getOrdersByUser(userId) { // Función que devuelve SOLO las órdenes de UN usuario específico.
        const orders = this.getAllOrders(); // PRIMERO obtenemos TODAS las órdenes.
        return orders.filter((order) => order.userId === userId); // FILTER: creamos NUEVO arreglo con SOLO las órdenes cuyo userId coincida exactamente.
    }, // Fin de getOrdersByUser.


    // ===== ACTUALIZAR ESTADO DE UNA ORDEN =====
    updateOrderStatus(orderId, newStatus) { // Función que CAMBIA el estado de una orden específica (ej: pending → preparing).
        const orders = this.getAllOrders(); // Obtenemos todas las órdenes.
        
        const order = orders.find((o) => o.id === parseInt(orderId) || o.id === orderId); // BUSCAMOS la orden por ID: -->
                                                                                          // - parseInt(orderId): convierte string a número POR SI acaso
                                                                                          // - || o.id === orderId: también compara como string (flexible)
        
        if (order) { // Si ENCONTRAMOS la orden.
            order.status = newStatus; // CAMBIAMOS su propiedad status al nuevo valor (ej: "preparing").
            StorageService.updateOrder(order); // ACTUALIZAMOS la orden en localStorage.
            return true; // DEVOLVEMOS true = éxito en la actualización.
        } // Fin del if (orden encontrada).
        
        return false; // Si NO encontramos la orden, devolvemos false = fallo.
    }, // Fin de updateOrderStatus.


    // ===== FUNCIÓN AUXILIAR: COLOR POR ESTADO =====
    getStatusColor(status) { // Función que DEVUELVE un color según el estado de la orden (para CSS/UI).
        switch (status) { // ESTRUCTURA switch: compara status con cada caso y ejecuta su código.
            case "pending": // Si el estado es "pending" (pendiente).
                return "orange"; // Devuelve color naranja.
            case "preparing": // Si el estado es "preparing" (preparando).
                return "blue"; // Devuelve color azul.
            case "delivered": // Si el estado es "delivered" (entregado).
                return "green"; // Devuelve color verde.
            default: // SI NO coincide con ninguno de los casos anteriores (catch-all).
                return "gray"; // Devuelve color gris por defecto.
        } // Fin del switch.
    } // Fin de getStatusColor.
}; // Fin del objeto OrderService.


//"OrderService es un objeto con 5 métodos CRUD para gestionar órdenes usando localStorage (sin backend)."