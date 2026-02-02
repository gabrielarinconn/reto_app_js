/*“Importo el servicio de almacenamiento para inicializar 
y manejar los datos de la aplicación,pinta el HTML del login, importa vistas segun rol o ruta,autenticacion de usuario”*/
import { StorageService } from "./services/storage.js";
import { AuthService } from "./services/auth.js";
import { renderLogin } from "./pages/login.js";
import { renderUserDashboard } from "./pages/userDashboard.js";
import { renderAdminDashboard } from "./pages/adminDashboard.js";
import { renderProfile } from "./pages/profile.js";
import "./style.css"; // Ensure styles are loaded

const app = document.querySelector("#app");//Uso querySelector para decirle a JavaScript dónde va a renderizar el contenido principal.”
const loginContent = document.querySelector("#login-content"); //Contenedor exclusivo para el login.Separé el login del resto de la aplicación para controlarlo mejor.

function init() { //Esta función arranca toda la aplicación.
  StorageService.init();//Inicializa el LocalStorage con datos si está vacío. Esto simula una base de datos inicial.”
  router(); // Initial route check

  // Handle navigation links
  document.addEventListener("click", (e) => { //Escucha todos los clics de la página
    if (e.target.matches("[data-link]")) { //Solo actúa si el elemento tiene data-link.Uso atributos personalizados para controlar la navegación del SPA.”
      e.preventDefault();//Evita que el navegador recargue la página
      navigateTo(e.target.getAttribute("href"));//Cambia la ruta usando JavaScript.
    }
  });

  // Handle browser back/forward
  window.addEventListener("popstate", router); //Detecta cuando el usuario usa <- -> del navegador.Mantengo sincronizada la URL con la vista.
}

export function navigateTo(url) { //Función pública para cambiar de ruta.
  history.pushState(null, null, url);//Cambia la URL sin recargar la página. Uso la API History para simular navegación real.”
  router(); //Vuelve a evaluar qué vista mostrar.
}

function router() { //Decide qué se ve en pantalla.
  const user = AuthService.getCurrentUser(); //Obtiene el usuario logueadoSi no hay usuario, no hay sesión.
  const path = window.location.pathname;//Obtiene la ruta actual (/login, /dashboard, etc.).

  // Clear previous content
  app.innerHTML = "";
  loginContent.innerHTML = "";
  app.style.display = "block"; //Limpia el contenido anterior antes de renderizar.Evito que se mezclen vistas.

  // Login Route
  if (!user) { //si no hay una sesion iniviada
    if (path !== "/login" && path !== "/") { //si intenta acceder a otra ruta
      navigateTo("/login");//Protejo las rutas para usuarios no autenticados.”
      return;
    }
    app.style.display = "none";
    loginContent.innerHTML = renderLogin();
    attachLoginEvents(); // Muestra solo el login y conecta los eventos.
    return;
  }

  // Authenticated Routes
  if (path === "/login" || path === "/") {
    // Redirect based on role if already logged in
    if (user.role === "admin") navigateTo("/admin");//Redirección según rol
    else navigateTo("/dashboard");
    return;
  }

  if (path === "/profile") { //Renderiza perfil del usuario
    renderProfile(app);
    return;
  }

  if (path === "/admin") {

    if (user.role !== "admin") { //Evito que un usuario normal acceda al panel de administrador.
      alert("Access Denied");
      navigateTo("/dashboard");
      return;
    }
    renderAdminDashboard(app);
    return;
  }

  if (path === "/dashboard") {
    if (user.role === "admin") {
      navigateTo("/admin"); // Evita que el admin entre al dashboard de usuario
      return;
    }
    renderUserDashboard(app);
    return;
  }

  // 404 - Default to dashboard logic
  navigateTo("/dashboard");//“Manejo rutas inválidas redirigiendo a una vista válida.”
}

// Logic for Login View Events
function attachLoginEvents() {
  const form = document.querySelector("#login-form");
  if (form) {
    form.addEventListener("submit", (e) => {//Captura el envío del login.
      e.preventDefault();//Evita recarga
      const email = form.email.value;
      const password = form.password.value;//Obtiene datos ingresados.
      const user = AuthService.login(email, password);//Intenta autenticar.

      if (user) {
        navigateTo(user.role === "admin" ? "/admin" : "/dashboard");//Redirige según rol.
      } else {
        alert("Invalid credentials!");//manejo de error
      }
    });
  }
}

// Start application
document.addEventListener("DOMContentLoaded", init);//Ejecuta init cuando el HTML ya cargó.
/*Esto garantiza que el DOM esté listo antes de usarlo.” */



/*Este archivo implementa un SPA con control de rutas, autenticación, protección por roles y 
navegación sin recarga usando la API History, manteniendo el código modular y organizado. */