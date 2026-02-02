export function renderLogin() {
  return `
    <div class="login-container">
        <h1>Welcome to Riwi Eats</h1>
        <form id="login-form">
            <div class="form-group">
                <label for="email">Email</label>
                <input type="email" id="email" name="email" required placeholder="admin@riwi.com" />
            </div>
            <div class="form-group">
                <label for="password">Password</label>
                <input type="password" id="password" name="password" required placeholder="******" />
            </div>
            <button type="submit" class="btn-primary">Login</button>
        </form>
        <p class="hint">Hint: admin@riwi.com / admin | user@riwi.com / user</p>
    </div>
  `;
}
/*"Esta función renderLogin() genera el HTML completo de la pantalla de login como un template literal."

export function renderLogin() {: Define y exporta una función que NO recibe parámetros.

return \...html...`;`: Devuelve UN STRING gigante con todo el HTML usando backticks (permite interpolación).

<div class="login-container">: Contenedor principal con clase CSS para centrar y estilizar.

<form id="login-form">: Formulario con ID único para enganchar eventos JavaScript.

form-group: Cada campo (email/contraseña) está en su propio contenedor con espaciado CSS.

<label for="...">: Etiquetas conectadas a sus inputs mediante el atributo for.

<input>: Dos campos obligatorios (required):

Email: type="email" valida formato de correo

Password: type="password" oculta caracteres

<button type="submit">: Botón que dispara el evento submit del formulario.

<p class="hint">: Párrafo con credenciales de prueba para facilitar el desarrollo.

Flujo: Esta función se llama desde main.js → Devuelve string HTML → Se inyecta en container.innerHTML → Se ve la pantalla de login → Otro archivo (login.js) engancha el evento submit para procesar el login.

Resultado: Una pantalla de login profesional con validación HTML5 nativa y credenciales de prueba visibles. */