## ARQUITECTURA MVC (MODELO - VISTA - CONTROLADOR)

MVC es un patrón de arquitectura que divide una aplicación en tres componentes con responsabilidades claras:

1. Model (Modelo): representa datos y lógica de negocio. Aquí van los objetos/datos, consultas a la base de datos, validaciones de negocio, acceso a repositorios y transformaciones de datos.

2. View (Vista): la capa de presentación. En aplicaciones web: HTML/templating, o en APIs la representación (JSON). Su responsabilidad es mostrar datos al usuario.

3. Controller (Controlador): recibe entradas (requests), coordina la acción: valida, llama al modelo/servicios y devuelve una vista/respuesta. Orquestador entre Model y View.

**El objetivo principal es la separación de responsabilidades (Separation of Concerns): cada capa hace una sola cosa, más fácil de mantener y testear.**

### ¿Cuándo debería usar MVC?

- Usa MVC cuando:

Vas a construir aplicaciones web o APIs con lógica no trivial.

Quieres equipos que trabajen separados (frontend/back, o controllers vs lógica de negocio).

Necesitas mantenibilidad y escalabilidad del código a mediano-largo plazo.

Quieres testabilidad (puedes mockear modelos o controllers con facilidad).

- No es ideal si:

Estás haciendo un script pequeño o prototipo muy rápido donde la sobre-ingeniería te ralentiza.

Tienes una aplicación extremadamente simple (p. ej. una página estática con 1–2 endpoints).

Cómo se usa profesionalmente (prácticas y estructura)

En proyectos reales MVC se suelen añadir capas intermedias para mayor claridad: services, repositories, validators, dto/mappers. No es “MVC puro” rígido, sino una adaptación práctica.

```bash
/src
  /controllers     // recibe req/res, orquesta
  /services        // lógica de negocio (transacciones, reglas)
  /models          // definiciones/ORM (Sequelize/TypeORM) o consultas SQL
  /repositories    // acceso a la BD (opcional, separación para testing)
  /routes          // define endpoints y middleware
  /middlewares     // auth, error handler, validation, logging
  /validators      // Joi/zod/schema para inputs
  /utils
  /config
  /tests

```

### Flujo típico en una petición (buenas prácticas)

1. Route recibe request → pasa a Controller (o middleware de validación).

2. Controller valida/normaliza entrada (o delega al validator). Llama a service.

3. Service implementa la lógica: transacciones, llamadas a repository o model, coordinación entre entidades.

4. Repository/Model ejecuta consultas DB/ORM.

5. Service devuelve resultado al Controller.

6. Controller responde (JSON/HTML) y maneja códigos de estado.

### Otras prácticas profesionales

- Controllers finos (thin controllers): mover la lógica a servicios.

- Inyección de dependencias o pasar db/repositorios como parámetros — facilita tests.

- Transacciones cuando hay múltiples modificaciones (para mantener consistencia).

- Validación de inputs con librerías (Joi, zod, Yup).

- Manejo centralizado de errores (middleware errorHandler).

- Logging estructurado (p. ej. Winston, Pino).

- Migrations y seeds (Flyway, Sequelize migrations, Knex).

- DTOs y mappers para separar entidad DB de la forma de respuesta.

- Pruebas unitarias y de integración: mocks de repositorio y tests contra DB en memoria o contenedo

### Ventajas de MVC

- Separation of concerns: facilita mantenimiento y colaboración.

- Escalabilidad: código organizado para crecer (más endpoints, lógica).

- Testabilidad: capas separadas facilitan pruebas unitarias e integración.

- Reusabilidad: services y repositorios pueden reusarse en varios controllers.

- Claridad para equipos: roles claros (frontend, backend, DB).

- Sustitución y evolución: puedes cambiar la vista (UI) sin tocar la lógica de negocio.

### Desventajas / cuando puede fallar

Overhead en proyectos pequeños: mucha estructura para algo simple.

Posible ambigüedad: “qué va en model vs service” si no hay guía.

Riesgo de ‘fat models’: si no controlas, el model acumula demasiada lógica.

Curva de aprendizaje: para nuevos devs sin experiencia con capas adicionales.

No cubre todo: no dicta cómo organizar cross-cutting concerns (auth, logging) — hay que diseñarlos.

### Variaciones y patrones relacionados (útiles profesionalmente)

MVC clásico — ideal para frameworks con Views (Rails, Laravel).

API-centric MVC — Views son JSON (Express, Fastify).

MVVM / MVP — más común en apps frontend/desktop/mobile.

Hexagonal / Ports & Adapters / Clean Architecture — similar separación pero más estricta para aislar infra (DB, web) de dominio; recomendable en apps grandes y críticas.

Repository + Service layer — muy común en Node para testabilidad.

### Inyecccion de dependencias

🧩 1. ¿Qué es la inyección de dependencias?

En pocas palabras:

La inyección de dependencias es un patrón que consiste en “inyectar” los objetos que una clase necesita (sus dependencias) desde afuera, en lugar de crearlos dentro de la clase.

```js
class MovieService {
  constructor() {
    // ❌ Aquí el servicio crea directamente su dependencia
    this.movieRepository = new MovieRepository();
  }

  async getAll() {
    return this.movieRepository.findAll();
  }
}
```

**Este código funciona, pero tiene un problema:
MovieService depende directamente de una implementación específica (MovieRepository).
Si mañana quieres usar otra base de datos o un repositorio distinto (p. ej. Mongo, memoria, mocks para test), tendrías que modificar el servicio → rompe el principio de inversión de dependencias (SOLID).**

Ejemplo correcto con DI

```js
class MovieService {
  constructor(movieRepository) {
    this.movieRepository = movieRepository;
  }

  async getAll() {
    return this.movieRepository.findAll();
  }
}
```

```js
// app.js
const MovieRepository = require("./movieRepository");
const MovieService = require("./movieService");

const movieRepository = new MovieRepository();
const movieService = new MovieService(movieRepository);

movieService.getAll();
```

🧠 2. ¿Por qué se usa la inyección de dependencias?
🔹 Beneficios principales:

Desacoplamiento: las clases no crean directamente sus dependencias → más modularidad.

Facilita testing: puedes inyectar mocks o fakes para pruebas.

Reutilización: puedes usar el mismo servicio con distintas implementaciones de repositorio.

Escalabilidad: ideal cuando tu proyecto crece y manejas decenas de módulos.

Cumple el principio de inversión de dependencias (SOLID):

“Los módulos de alto nivel no deberían depender de módulos de bajo nivel, sino de abstracciones.”

🧱 3. Cómo se aplica en una arquitectura (como MVC o Clean Architecture)

Vamos a ponerlo en contexto con una app Node + Express tipo MVC o Clean Architecture.

```bash
/src
  /controllers
  /services
  /repositories
  /db
  app.js

```

--> Siempre que uses inyeccion de dependencias , trata de inyectar es adependencia desde lo mas lejos de las capas
