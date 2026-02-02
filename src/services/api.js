// ===== FUNCIÓN GET (LEER datos del servidor) =====
export async function get(url) { // Exportamos la función get; es ASYNC porque espera respuesta del servidor; recibe "url" (dirección donde buscar datos).
  try { // Abrimos bloque TRY para intentar hacer la petición; si falla, va al CATCH.
    const response = await fetch(url); // Hacemos petición HTTP GET al servidor usando fetch(); ESPERAMOS la respuesta y la guardamos en "response".
    const data = await response.json(); // Convertimos la respuesta del servidor (JSON) a un objeto JavaScript; ESPERAMOS y guardamos en "data".
    return data // DEVOLVEMOS los datos al que llamó la función (ej: array de usuarios, órdenes, etc.).
  } catch (error) { // Si ALGO falla (servidor apagado, sin internet, etc.), ejecuta este bloque CATCH.
    console.error("Error en GET:", error); // Mostramos el error en la CONSOLA del navegador para debuggear (el desarrollador lo ve, usuario no).
  } // Fin del bloque try-catch.
} // Fin de la función get.


// ===== FUNCIÓN POST (CREAR nuevos datos en el servidor) =====
export async function post(url, body) { // Exportamos post; recibe "url" (dónde guardar) y "body" (datos a guardar como objeto).
  try { // Intentamos hacer la petición POST.
    const response = await fetch(url, { // Hacemos petición HTTP POST con fetch(); le pasamos UN OBJETO de configuración.
      method: "POST", // ESPECIFICAMOS que es una petición POST (crear nuevo recurso).
      headers: { // CABECERAS HTTP: le decimos al servidor QUÉ TIPO de datos le enviamos.
        "Content-Type": "application/json" // Indicamos que los datos están en formato JSON.
      },
      body: JSON.stringify(body) // Convertimos el objeto "body" a STRING JSON para enviarlo al servidor.
    }); // Fin del objeto de configuración de fetch.


    const data = await response.json(); // Convertimos la RESPUESTA del servidor (normalmente el nuevo recurso creado) a objeto JavaScript.
    return data // DEVOLVEMOS la respuesta del servidor (ej: el usuario recién creado con su nuevo ID).
  } catch (error) { // Si falla la petición (servidor no responde, etc.).
    console.error("Error en POST:", error); // Mostramos error en consola para debugging.
  } // Fin del try-catch.
} // Fin de la función post.




// ===== FUNCIÓN UPDATE (ACTUALIZAR datos existentes) =====
export async function update(url, id, body) { // Exportamos update; recibe "url" base, "id" del recurso a actualizar, "body" con datos nuevos.
  try { // Intentamos actualizar.
    const response = await fetch(`${url}/${id}`, { // Construimos URL completa: ej "http://localhost:3000/orders/123"; hacemos PUT.
      method: "PUT", // Método HTTP PUT = ACTUALIZAR recurso existente.
      headers: { // Cabeceras que dicen al servidor el formato de los datos.
        "Content-Type": "application/json" // Datos en formato JSON.
      },
      body: JSON.stringify(body) // Convertimos objeto "body" a JSON string; ejemplo: { status: "listo" }
    }); // Fin de configuración fetch.


    const data = await response.json(); // Convertimos respuesta del servidor a objeto JavaScript.
    console.log("PUT actualizado:", data); // MOSTRAMOS en consola los datos actualizados (útil para debugging).
    return data; // DEVOLVEMOS los datos actualizados.
  } catch (error) { // Si falla la actualización.
    console.error("Error en PUT:", error); // Error en consola.
    throw error; // RELANZAMOS el error para que quien llamó la función también lo maneje.
  } // Fin del try-catch.
} // Fin de update.


// ===== FUNCIÓN REMOVE (ELIMINAR datos del servidor) =====
export async function remove(url, id) { // Exportamos remove; recibe "url" base e "id" del recurso a eliminar.
  try { // Intentamos eliminar.
    const response = await fetch( `${url}/${id}`, { // Construimos URL completa: ej "http://localhost:3000/orders/123"; hacemos DELETE.
      method: "DELETE" // Método HTTP DELETE = ELIMINAR recurso.
    }); // No necesita headers ni body porque solo eliminamos.


    if (response.ok) { // Verificamos si la petición fue EXITOSA (status 200-299).
      console.log("DELETE: recurso eliminado correctamente"); // Mensaje de éxito en consola.
      return true; // DEVOLVEMOS true = eliminación exitosa.
    } else { // Si el servidor devolvió error (ej: 404 no encontrado).
      console.error("Error al eliminar"); // Mensaje de error en consola.
      return false; // DEVOLVEMOS false = fallo en eliminación.
    } // Fin del if/else de verificación.
  } catch (error) { // Si hay error de red, servidor caído, etc.
    console.error("Error en DELETE:", error); // Error en consola.
    throw error; // RELANZAMOS error para manejo superior.
  } // Fin del try-catch.
} // Fin de la función remove.


//"Este archivo contiene 4 funciones CRUD universales para comunicarse con cualquier API REST usando fetch(): GET, POST, PUT, DELETE."