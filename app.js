import express from "express";
import { createRouter } from "./routes/movies.js";
import { corsMiddleware } from "./middlewares/cors.js";

export const createApp = ({ movieModel }) => {
  const app = express(); // creamos la app de express
  const PORT = process.env.PORT ?? 3000;

  // const person = {
  //   name: "Josmar",
  //   age: 17,
  // };

  // para saber las claves de un objeto literal
  // console.log(Object.keys(person).length);

  app.use(express.json()); // Midleware que hace la mutacion de la data de la request al req.body para acceder a ella directamente

  app.use(corsMiddleware());

  // para usar el enrutador que creamos para manejar las rutas que tengan que ver con el path /movies
  app.use("/movies", createRouter({ movieModel })); // <-- lo que indica es que, cuando se acceda a /movies, voy a cargar el enrutador (todas las rutas) que se creo

  // Para manejar la Home
  app.get("/", (req, res) => {
    res.send("Hola bro");
  });

  // Para manejar el 404
  app.use((req, res) => {
    res.status(404).send("<h1>Not found😔<h1/>");
  });

  // Iniciar el servidor en un puerto especifico
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
};
