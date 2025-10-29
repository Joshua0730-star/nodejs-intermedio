import { validateMovie, validatePartialMovie } from "../schemas/movies.js";
export class MovieController {
  constructor({ movieModel }) {
    this.MovieModel = movieModel;
  }
  // En el controlador lo que hacemos es manejar las peticiones y ver como las controlamos de manera interna
  getAll = async (req, res) => {
    try {
      // siempre usa el try catch para manejar errores
      const { genre } = req.query;

      const movies = await this.MovieModel.getAll({ genre }); // no se como se hace el proceso internamente, y esa es la clave, que el proceso interno no se encuentre aqui en medio

      return res.send(movies);
    } catch (error) {
      console.error(error);
    }
  };

  async getById(req, res) {
    const { id } = req.params;
    const movie = await this.MovieModel.getById({ id });
    return res.send(movie);
  }

  create = async (req, res) => {
    const result = validateMovie(req.body);

    if (result.error) {
      console.error("Hubo un error en la validacion de los datos");
      return res
        .status(400)
        .send({ message: JSON.parse(result.error.message) });
    }

    const data = await this.MovieModel.create(result.data);

    if (data instanceof Error) {
      console.error(data);
      return;
    }

    return res.status(201).send(data);
  };

  update = async (req, res) => {
    const { id } = req.params;

    const result = validatePartialMovie(req.body);

    if (!result.success) {
      return res.status(400).send({ error: JSON.parse(result.error.message) });
    }

    const updateMovie = await this.MovieModel.update({ id }, result.data);

    return res.json(updateMovie);
  };

  delete = async (req, res) => {
    // recuperar el id de la req.params
    const { id } = req.params;

    if (!id) {
      return res.status(400).send({ mes: "Id not valid" });
    }

    const currrentMovies = await this.MovieModel.delete({ id });

    if (currrentMovies.error) return res.json({ msg: currrentMovies[message] });

    return res.json({ msg: "Movie deleted ✅", currrentMovies });
  };
}
