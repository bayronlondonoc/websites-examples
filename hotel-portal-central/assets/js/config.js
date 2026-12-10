/* =====================================================================
   Hotel Portal Central — configuración del motor de reservas
   ---------------------------------------------------------------------
   Hoy TODOS los botones "Reservar" del sitio apuntan a "#" (vacío), a
   pedido del hotel: el motor de reservas lo instala otra persona.

   Para conectarlo hay dos caminos (cualquiera sirve):

   1) Cambiar `url` aquí abajo por el enlace del motor. El sitio lo pone
      solo en todos los botones "Reservar" (header, portada, tarjetas de
      habitación, barra de fechas, menú móvil, etc.).

   2) O buscar en el HTML los enlaces que tienen  data-reservar  (todos
      tienen href="#") y reemplazar el "#" a mano.

   Si el motor acepta fechas y huéspedes por URL, escribe en `params` el
   nombre que usa para cada dato, por ejemplo:
       params: { llegada: "checkin", salida: "checkout", adultos: "adults" }
   Lo que quede vacío no se envía. Las fechas salen en formato AAAA-MM-DD.
   `habitacion` envía el código de la habitación desde la que se hizo clic
   (standard, superior, suite, suite-superior, doble, triple, cuadruple).
   ===================================================================== */
window.PORTAL_RESERVAS = {
  url: "#",
  abrirEnNuevaPestana: false,
  params: {
    llegada: "",
    salida: "",
    adultos: "",
    ninos: "",
    habitaciones: "",
    habitacion: ""
  }
};
