# Hotel El Edén Parque del Café — notas de la propuesta

Sitio **multipágina** (7 páginas), estático, sin build ni npm. Mismo proceso que
[`hotel-tres-altares`](../hotel-tres-altares/NOTAS.md).

---

## Línea gráfica: de dónde salió

Extraída del sitio real (`eledenparquedelcafe.com`) y de su entorno — casona cafetera junto al
Parque Nacional del Café, en pleno Paisaje Cultural Cafetero (Patrimonio UNESCO):

| | Inspiración real | En esta propuesta |
|---|---|---|
| Paleta | Casona cafetera, guadual, atardecer del Quindío | `--bg #fef1e7` `--bg-2 #fbe4cf` `--bg-3 #f6d6b4` crema/arena cafetera |
| Verde profundo | Guadual, montaña del Eje Cafetero | `--ink #093534` `--teal #006869` |
| Dorado | Grano de café, luz de tarde | `--gold #fac075` `--gold-deep #e8a24f` |
| Turquesa | Acento fresco, piscina | `--turq #44cfcc` |
| Display | — | **Playfair Display** |
| Label | — | **Questrial** |
| Cuerpo | — | **PT Sans** |
| Sistema visual | Paisaje orgánico, ondas de guadual | **Organic Biophilic / Liquid Wave** — `.blob-frame` para fotos, `.wave-divider` entre secciones |

---

## Estructura

```
index.html          Portada
habitaciones.html   Las 4 habitaciones + galería
servicios.html       Piscina, restaurante, sendero, eventos
nosotros.html        Quiénes somos + Paisaje Cultural Cafetero UNESCO
alrededores.html      Parque del Café, PANACA, Salento, Valle de Cocora + testimonios
reservar.html         WhatsApp / teléfono / contacto + FAQ
creditos.html         Créditos fotográficos
```

---

## Datos reales usados (verificados en `lib/manifest.js`)

- Dirección: **Km 3 Vía Montenegro – Parque del Café, Vereda Cantores, Montenegro, Quindío**
- WhatsApp: **+57 315 558 1892**
- Teléfonos adicionales: **321 223 0463 · 310 846 9590**
- Correo general: **hoteleledenparquedelcafe@hotmail.com**
- Correo de reservas: **contacto@eledenparquedelcafe.com**
- Instagram: **@hoteleledenquindio** · Facebook: **Hoteleledenquindio**
- **4 tipos de habitación** publicados por el hotel: Suite, Triple Estándar, Cuádruple Estándar,
  Quíntuple Estándar. El sitio real no publica un número total de cuartos, así que esta propuesta
  tampoco lo inventa — solo habla de los 4 tipos.
- A 800 metros del Parque Nacional del Café (10 min caminando).
- 6 reseñas reales de huéspedes tomadas de Airbnb (con nombre y ciudad de origen).
- 6 certificaciones/afiliaciones reales: Cotelco, Check-in certificado, Superanfitrión Airbnb,
  y 3 distintivos de Booking.com (Salud y Seguridad, Viajes Sostenibles, Travel Proud).

---

## Fotografía

Las 15 imágenes son fotos reales con licencia libre (CC0, CC BY o CC BY-SA — ninguna `by-nc-*`),
acreditadas en `assets/credits.json` y visibles en `creditos.html`. Como el sitio oficial del
hotel no expone fotografía propia descargable en alta resolución, todas son de banco (Wikimedia
Commons, StockSnap, WordPress Photos, Rawpixel) elegidas para calzar con el entorno real: paisaje
cafetero del Eje Cafetero, piscina, habitaciones de estilo similar a las 4 reales.

**Pendiente si el hotel entra en conversación real**: reemplazar por fotografía propia de la
fachada, las 4 habitaciones reales y la piscina — mismo proceso que en Tres Altares: sobrescribir
el archivo en `assets/img/` con el mismo nombre y borrar su entrada en `credits.json`.

### Tiempos y distancias
Los usados (800 m / 10 min a pie al Parque del Café, ~45 min en carro a Cocora) son los que
publica el propio hotel en su sitio. No se inventó ninguno.

---

## Cómo verla

```bash
node "C:\Users\Windows\Downloads\Proyectos\Websites Examples\.claude\static-server.js"
```

Con `.claude/launch.json` apuntando a `hotel-eden-parque-del-cafe/`, o sirviendo la carpeta
directamente con cualquier servidor estático. `creditos.html` necesita servidor (lee un JSON);
el resto funciona con doble clic en `index.html`.
