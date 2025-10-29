// Aqui van a ir los procesos internos de las interacciones que va a tener cada recurso, se pueden hacer de varias maneras, siempre busca la mejor manera para adaptar el recurso, en este caso vamos a usar una clase
import { randomUUID } from "node:crypto";
import { readJSON } from "../../utils.js";
const movies = readJSON("./movies.json");
// const movies = readFileSync("../movies.json");
// console.log(movies);

export class MovieModel {
  // usaremos metodos estaticos, para manejar las acciones de este recurso y su logica, y no poner en el otro fichero todo en medio y ver de donde salen y se filtran los datos
  static getAll = async ({ genre }) => {
    if (genre) {
      const filterMovies = movies.filter((movie) =>
        movie.genre.some((g) => g.toLowerCase() === genre.toLowerCase())
      );
      return filterMovies;
    }

    return movies;
  };

  static async getById({ id }) {
    // se recibe y se pasa como objeto porque es mas facil de extender para el futuro si toca pasarle mas filtros de busqueda
    if (id) {
      const movie = movies.find((movie) => movie.id == id);
      return movie;
    }
    return `${id} not found`;
  }

  static async create(movieShape) {
    // Lo importante es que la logica no se vea tan extenta y accesible
    const newMovie = {
      // Crearemos una ID dinamicamente!
      id: randomUUID(),
      ...movieShape,
    };

    movies = [...movies, newMovie];

    return newMovie;
  }

  static async update({ id }, movieShape) {
    const movieIndex = movies.findIndex((movie) => movie.id === id);

    if (movieIndex === -1) {
      // si es menor que 0 o es igual a -1 quiere decir que no la encontro
      return res.status(404).send({ message: "Movie not found" });
    }

    const updateMovie = {
      ...movies[movieIndex],
      ...movieShape,
    };

    movies[movieIndex] = updateMovie;

    return updateMovie; // retorno el nuevo recurso actualizado
  }

  static async delete({ id }) {
    if (!id) return { message: "Id not valid" };
    const newMovies = movies.filter((movie) => movie.id !== id);

    movies = [...newMovies]; // actualizo la data (en base de datos)

    return movies;
  }
}
