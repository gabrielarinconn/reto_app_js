import { StorageService } from "./storage.js"; // Importamos el StorageService desde el archivo storage.js; este servicio se encarga de GUARDAR/LEER datos en localStorage del navegador.


// Creamos y EXPORTAMOS un OBJETO llamado AuthService que contiene TODAS las funciones de autenticación.
export const AuthService = { // Definimos AuthService como un objeto literal con 3 métodos (funciones): login, logout y getCurrentUser.
  
  // ===== MÉTODO LOGIN (iniciar sesión) =====
  login(email, password) { // Primera función del objeto: recibe email y password que el usuario escribió en el formulario.
    const user = StorageService.getUserByEmail(email); // BUSCAMOS el usuario en localStorage usando su email; devuelve el objeto usuario O null si no existe.
    
    if (user && user.password === password) { // VERIFICAMOS dos cosas: 1) que el usuario exista (user no es null), 2) que la contraseña coincida exactamente.
      
      const sessionUser = { // Creamos un OBJETO "sessionUser" con los datos del usuario que vamos a guardar en sesión (SIN la contraseña por seguridad).
        id: user.id, // ID único del usuario.
        name: user.name, // Nombre completo del usuario.
        email: user.email, // Email del usuario.
        role: user.role, // Rol del usuario (puede ser "user" o "admin").
      }; // Fin del objeto sessionUser.
      
      StorageService.setSession(sessionUser); // GUARDAMOS el usuario en localStorage como SESIÓN ACTIVA usando el StorageService.
      return sessionUser; // DEVOLVEMOS el objeto sessionUser para que quien llamó login() pueda usarlo inmediatamente.
    } // Fin del if (credenciales correctas).
    
    return null; // Si el usuario NO existe O la contraseña es incorrecta, devolvemos null (login fallido).
  }, // Fin del método login.


  // ===== MÉTODO LOGOUT (cerrar sesión) =====
  logout() { // Función simple para cerrar sesión; NO recibe parámetros.
    StorageService.clearSession(); // LLAMAMOS al StorageService para ELIMINAR/BORRAR la sesión activa del localStorage.
  }, // Fin del método logout (muy simple).


  // ===== MÉTODO GETCURRENTUSER (obtener usuario actual) =====
  getCurrentUser() { // Función que devuelve el usuario que está actualmente logueado.
    return StorageService.getSession(); // Simplemente LEEMOS del localStorage la sesión activa y la devolvemos; si no hay sesión, devuelve null.
  }, // Fin del método getCurrentUser.
}; // Fin del objeto AuthService.


//"Este archivo crea un servicio completo de AUTENTICACIÓN usando localStorage del navegador."