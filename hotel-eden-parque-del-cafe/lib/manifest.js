/* Hotel El Edén Parque del Café — datos de marca.
   Todo lo de aquí sale del sitio oficial (eledenparquedelcafe.com).
   IIFE clásica, sin import/export. */
(function () {
  "use strict";

  window.__BRAND__ = {
    name: "El Edén",
    fullName: "Hotel El Edén Parque del Café",
    tagline: "Disfruta de tu estadía al máximo, cerca de todo.",
    claim: "Casona cafetera a 800 metros del Parque Nacional del Café",

    /* --- Contacto real --- */
    address: "Km 3 Vía Montenegro – Parque del Café, Vereda Cantores, Montenegro, Quindío",
    addressShort: "Vía Montenegro – Parque del Café, Quindío",
    email: "hoteleledenparquedelcafe@hotmail.com",
    emailReservas: "contacto@eledenparquedelcafe.com",
    phoneDisplay: "+57 315 558 1892",
    phones: ["315 558 1892", "321 223 0463", "310 846 9590"],
    whatsapp: {
      number: "573155581892",
      link: "https://api.whatsapp.com/send/?phone=573155581892&type=phone_number&app_absent=0"
    },
    instagram: "https://www.instagram.com/hoteleledenquindio",
    facebook: "https://www.facebook.com/Hoteleledenquindio",
    maps: "https://www.google.com/maps/dir//Hotel+El+Eden+Parque+del+Cafe+Km+3+Vda.+Cantores+Montenegro,+Quind%C3%ADo/@4.5479642,-75.7699747,17z",
    waze: "https://ul.waze.com/ul?ll=4.54822264%2C-75.76989412&navigate=yes&zoom=17",

    /* --- Habitaciones reales publicadas por el hotel --- */
    rooms: [
      {
        id: "suite",
        num: "01",
        name: "Suite",
        tagline: "Vista al cultivo de café y al guadual.",
        text: "Arquitectura cafetera por fuera, diseño moderno por dentro. Smart TV, minibar, ventilador de techo, sofá cama, mesa de trabajo, cortinas eléctricas, baño privado, escritorio y terraza privada.",
        forWho: "Ideal para parejas y viajeros que buscan naturaleza sin renunciar a las comodidades de casa.",
        beds: "Cama doble + sofá cama",
        img: "assets/img/room-suite.jpg",
        alt: "Suite del hotel con vista al cultivo de café y guadual"
      },
      {
        id: "triple",
        num: "02",
        name: "Habitación Triple Estándar",
        tagline: "1 cama doble y 1 cama sencilla.",
        text: "Ventilador de techo, televisor LCD, internet, minibar y baño privado.",
        forWho: "Ideal para parejas o familias pequeñas.",
        beds: "1 cama doble + 1 cama sencilla",
        img: "assets/img/room-triple.jpg",
        alt: "Habitación triple estándar con cama doble y cama sencilla"
      },
      {
        id: "cuadruple",
        num: "03",
        name: "Habitación Cuádruple Estándar",
        tagline: "2 camas dobles.",
        text: "Ventilador de techo, televisor LCD, internet, minibar y baño privado.",
        forWho: "Ideal para familias y grupos de amigos.",
        beds: "2 camas dobles",
        img: "assets/img/room-cuadruple.jpg",
        alt: "Habitación cuádruple estándar con dos camas dobles"
      },
      {
        id: "quintuple",
        num: "04",
        name: "Habitación Quíntuple Estándar",
        tagline: "2 camas dobles y 1 cama sencilla.",
        text: "Ventilador de techo, televisor LCD, internet, minibar y baño privado.",
        forWho: "Recomendada para grupos familiares o de amigos que vienen a conocer la región.",
        beds: "2 camas dobles + 1 cama sencilla",
        img: "assets/img/room-quintuple.jpg",
        alt: "Habitación quíntuple estándar para grupos familiares"
      }
    ],

    /* --- Servicios reales (home + página de servicios) --- */
    amenities: [
      { t: "Restaurante típico", d: "Desayuno incluido y menú a la carta con gastronomía de la región." },
      { t: "Piscina", d: "Zonas húmedas para adultos y niños." },
      { t: "Sendero ecológico", d: "Un recorrido propio para disfrutar del paisaje cafetero." },
      { t: "Agua caliente 24 horas", d: "En todas las habitaciones, todo el día." },
      { t: "Wi-Fi de fibra óptica", d: "Internet ilimitado y de alta velocidad en todo el hotel." },
      { t: "Parqueadero privado", d: "Vigilado las 24 horas dentro de las instalaciones." },
      { t: "Zona de juegos", d: "Espacio y juegos de mesa para adultos y niños." },
      { t: "Cultivo de café propio", d: "Con venta de café de la finca." }
    ],

    /* --- Eventos --- */
    events: [
      {
        t: "Eventos sociales",
        d: "Bodas, cumpleaños, aniversarios y reuniones familiares, con la asesoría necesaria para que salgan bien."
      },
      {
        t: "Eventos corporativos",
        d: "Reuniones empresariales, congresos y conferencias, con espacios, tecnología y logística a la medida."
      }
    ],

    /* --- Alrededores. Las 3 tarjetas reales que publica el hotel en su home. --- */
    entorno: [
      {
        mode: "A pie · 10 min",
        place: "Parque Nacional del Café",
        note: "A 800 metros del hotel, sobre el corredor turístico del Eje Cafetero",
        img: "assets/img/parque-cafe.jpg",
        alt: "Entrada del Parque Nacional del Café en Quindío"
      },
      {
        mode: "En carro",
        place: "PANACA",
        note: "El parque temático agropecuario más visitado del Eje Cafetero",
        img: "assets/img/panaca.jpg",
        alt: "Parque temático PANACA en el Eje Cafetero"
      },
      {
        mode: "En carro · 45 min",
        place: "Valle de Cocora",
        note: "Las palmas de cera más altas del mundo, camino a Salento",
        img: "assets/img/cocora.jpg",
        alt: "Palmas de cera en el Valle de Cocora, Quindío"
      }
    ],

    /* --- Reseñas reales de huéspedes (Airbnb / Booking) --- */
    testimonials: [
      {
        text: "La estancia fue genial, ojalá hubiéramos podido quedarnos un día más. La habitación y el baño son grandes y es exactamente como se ve en la imagen. Tenían agua caliente y el restaurante está al lado. El parque de café está muy cerca, podrías caminar hasta él. Definitivamente me hospedaría aquí de nuevo.",
        author: "Melissa",
        place: "Cali, Colombia",
        source: "Airbnb"
      },
      {
        text: "Es un lugar maravilloso, muy cerca al parque del café. Las instalaciones son hermosas, muy limpias. El espacio es grande, con una piscina grande y una vista hermosa. La persona que te recibe es muy amable y hay desayuno gratis. Regresaría.",
        author: "Adrox",
        place: "Tallahassee, Florida",
        source: "Airbnb"
      },
      {
        text: "Es un sitio ideal para descansar y disfrutar de atracciones como Panaca y el Parque del Café, a los que puedes llegar caminando en 10 minutos. El hotel tiene un encanto que lo hace muy agradable y acogedor, con una piscina muy agradable.",
        author: "Andrés",
        place: "Antioquia, Colombia",
        source: "Airbnb"
      },
      {
        text: "El lugar es fantástico, súper lindo, y las personas que trabajan ahí son super amables. La piscina es grande, las habitaciones cómodas, y hay un restaurante al lado del hotel a solo 10 minutos del parque del café.",
        author: "Rubén",
        place: "Bogotá, Colombia",
        source: "Airbnb"
      },
      {
        text: "Lugar encantador, muy limpio y bien situado. Jacqueline, Abelardo y Luis fueron extremadamente serviciales. Definitivamente volveré a comer zapotes de su árbol.",
        author: "Juliana",
        place: "Bogotá, Colombia",
        source: "Airbnb"
      },
      {
        text: "El lugar es muy bonito, tal como se ve en las fotos, con un paisaje precioso cerca del parque del café. Es extremadamente limpio y el personal muy amable: la recepción nos ayudó con transporte de confianza para ir a Panaca y a Salento. Volveremos y lo recomendamos.",
        author: "Lina",
        place: "Washington D.C.",
        source: "Airbnb"
      }
    ],

    /* --- Certificaciones reales --- */
    certifications: [
      "Afiliados a Cotelco",
      "Check-in certificado",
      "Superanfitrión de Airbnb",
      "Medidas de Salud y Seguridad Especiales · Booking.com",
      "Programa de Viajes Sostenibles · Booking.com",
      "Certificación Travel Proud · Booking.com"
    ],

    faqs: [
      { q: "¿Qué tan cerca está del Parque Nacional del Café?", a: "A 800 metros: se puede llegar caminando en unos 10 minutos." },
      { q: "¿El desayuno está incluido?", a: "Sí. El Restaurante Típico del hotel sirve desayuno y también tiene menú a la carta." },
      { q: "¿Cómo reservo?", a: "Por WhatsApp al +57 315 558 1892, o por los teléfonos 321 223 0463 y 310 846 9590." },
      { q: "¿Tienen piscina?", a: "Sí, con zonas húmedas para adultos y para niños." },
      { q: "¿Organizan eventos?", a: "Sí, sociales (bodas, cumpleaños, reuniones familiares) y corporativos (reuniones, congresos)." },
      { q: "¿Puedo ir a Panaca o al Valle de Cocora desde el hotel?", a: "Sí. Panaca queda en carro a corta distancia, y el Valle de Cocora a unos 45 minutos, camino a Salento." }
    ],

    keywords: ["EJE CAFETERO", "QUINDÍO", "MONTENEGRO", "PARQUE DEL CAFÉ", "GUADUAL", "PAISAJE CULTURAL CAFETERO", "CASONA CAFETERA", "COCORA"]
  };
})();
