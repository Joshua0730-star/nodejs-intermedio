import { Router } from "express"; // Router: es una clase especial que nos permite es crear un enrutador a partir del cual vamos a poder responder todos los paths relacionados con esa ruta

import { MovieController } from "../controllers/movies.js";

export const createRouter = ({ movieModel }) => {
  const moviesRouter = Router(); // Crear un enrutador para este contexto, en nuestro caso queremos usar este enrutador para todo lo que tenga que ver con el path /movies

  // para poder usar el patron de diseño de inyección de dependencias, debemos inyectar la dependencia desde lo mas fuera posible

  const movieController = new MovieController({ movieModel });

  // ahora podemos discriminar las rutas
  moviesRouter.get("/", movieController.getAll); // getAll: obtiene todos los recursos segun la logica del controlador
  moviesRouter.get("/:id", movieController.getById);
  moviesRouter.post("/", movieController.create);

  moviesRouter.patch("/:id", movieController.update);

  moviesRouter.delete("/:id", movieController.delete);

  return moviesRouter; // <-- retornamos el contexto del router
};
