import { get, post } from "../services/api.js"; // Importamos dos funciones llamadas get y post desde un archivo de servicios de API; estas funciones sirven para hacer peticiones al servidor (leer datos y guardar datos).
import { navigate } from "../../main.js";       // Importamos la función navigate desde el archivo principal; esta nos permite cambiar de página o de vista dentro de la aplicación SPA.


// Exportamos la función setupRegister para poder usarla en otros archivos.
export function setupRegister() {               // Definimos una función llamada setupRegister; su trabajo es preparar todo el comportamiento del formulario de registro.
  const form = document.getElementById("register-form"); // Buscamos en el HTML un elemento que tenga el id "register-form" (nuestro formulario de registro) y lo guardamos en la constante form.
  if (!form) return;                            // Si no se encontró el formulario (form es null), salimos de la función inmediatamente para evitar errores.


  form.addEventListener("submit", async (e) => { // Agregamos un "escuchador" de eventos al formulario para el evento "submit" (cuando el usuario intenta enviar el formulario). La función es async porque adentro usaremos await.
    e.preventDefault();                         // Evitamos el comportamiento por defecto del formulario (que recargue la página); así controlamos todo con JavaScript.


    const name = document.getElementById("name").value.trim();         // Tomamos el valor que el usuario escribió en el input con id "name", le quitamos espacios al inicio y al final, y lo guardamos en name.
    const email = document.getElementById("email").value.trim();       // Tomamos el valor del input con id "email", eliminando espacios sobrantes, y lo guardamos en email.
    const password = document.getElementById("password").value.trim(); // Tomamos el valor del input con id "password", sin espacios de sobra, y lo guardamos en password.
    const role = document.getElementById("role").value;                // Tomamos el valor seleccionado en el elemento con id "role" (por ejemplo, user/admin) y lo guardamos en role.


    if (!name || !email || !password) {         // Comprobamos si alguno de los campos obligatorios (nombre, email o contraseña) está vacío.
      Swal.fire("Ey", "Todos los campos son obligatorios", "warning"); // Si falta algún dato, mostramos una alerta con SweetAlert indicando que todos los campos son obligatorios.
      return;                                   // Y salimos de la función para no continuar con el proceso de registro.
    }


    try {                                       // Abrimos un bloque try para intentar ejecutar el código que puede fallar (las llamadas al servidor).
      // 🔎 Verificar si el email ya existe
      const existingUsers = await get(          // Usamos la función get (que hace una petición GET al servidor) y esperamos su respuesta con await.
        `http://localhost:3000/users?email=${email}` // Llamamos al endpoint de usuarios filtrando por email; esto pregunta al servidor si ya hay usuarios con ese email.
      );                                        // Al terminar la petición, en existingUsers tendremos un arreglo con los usuarios encontrados (si alguno coincide con ese email).


      if (existingUsers.length > 0) {           // Si el arreglo tiene una longitud mayor que 0, significa que ya existe un usuario registrado con ese correo.
        Swal.fire("Ups", "Ese correo ya está registrado", "error"); // Mostramos una alerta indicando que ese email ya está en uso.
        return;                                 // Salimos de la función para no crear un usuario duplicado.
      }


      const newUser = {                         // Creamos un objeto llamado newUser que representa al nuevo usuario que queremos registrar.
        name,                                   // Propiedad name: tomamos el valor que ya tenemos en la constante name.
        email,                                  // Propiedad email: tomamos el valor que ya tenemos en la constante email.
        password,                               // Propiedad password: tomamos el valor que ya tenemos en la constante password.
        role                                    // Propiedad role: tomamos el valor que ya tenemos en la constante role.
      };                                       


      // 💾 Crear usuario
      await post("http://localhost:3000/users", newUser); // Usamos la función post para enviar una petición POST al servidor, al endpoint de usuarios, enviando el objeto newUser para guardarlo en la base de datos.


      Swal.fire({                               // Mostramos una alerta personalizada con SweetAlert para informar que el registro fue exitoso.
        icon: "success",                        // icon: tipo de icono que se muestra, en este caso de éxito.
        title: "Registro exitoso",              // title: título del mensaje de la alerta.
        text: "Ahora puedes iniciar sesión",    // text: texto que explica que ya puede iniciar sesión.
        timer: 1500,                            // timer: la alerta se cerrará automáticamente después de 1500 milisegundos (1.5 segundos).
        showConfirmButton: false                // showConfirmButton: indicamos que no se muestre el botón de "OK", porque se cerrará sola.
      });                                       


      navigate("/");                            // Usamos la función navigate para enviar al usuario a la ruta raíz "/", que normalmente corresponde a la pantalla de login o inicio.


    } catch (error) {                           // Si algo falla dentro del try ( se ejecuta este bloque catch.
      console.error(error);                     // Mostramos el error en la consola del navegador para facilitar la depuración.
      Swal.fire("Error", "No se pudo crear el usuario", "error"); // Mostramos una alerta al usuario indicando que hubo un error al intentar crear el usuario.
    }                                           
  });                                           
}      


/*Este archivo se encarga de preparar el formulario de registro para que funcione.
Primero trae funciones para hablar con el servidor (get y post) y una función para cambiar de pantalla (navigate).
La función setupRegister busca el formulario por su id. Si no existe, no hace nada.
Si el formulario existe, le pone un evento al enviar. Ese evento evita que la página se recargue y recoge los datos: nombre, correo, contraseña y rol.
Valida que los campos obligatorios no estén vacíos. Si falta algo, muestra una alerta y no sigue.
Luego pregunta al servidor si ya hay un usuario con ese correo. Si encuentra alguno, avisa que el email ya está registrado y se detiene.
Si el correo es nuevo, arma un objeto newUser con los datos y lo envía al servidor para guardarlo.
Si todo sale bien, muestra un mensaje de éxito y redirige al usuario a la página principal para que pueda iniciar sesión.
Si ocurre algún error en la comunicación con el servidor, lo muestra en consola y enseña una alerta de error al usuario.*/