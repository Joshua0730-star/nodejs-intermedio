// acceder a la base de datos de my sql con el paquete mysql2 porque es mas moderno y robusto
import mysql from "mysql2/promise";

const DEFAULT_CONFIG = {
  // Configuracion por defecto
  host: "localhost",
  user: "root",
  port: 3306,
  password: "3008",
  database: "movies_db", // <-- especifica el nombre de la base de datos a usar
};

// crear la conexion a la base de datos
const connection = await mysql.createConnection(DEFAULT_CONFIG);

// const [result] = await connection.query(`SELECT UUID() AS id`); // <-- nos retorna un UUID porque estamos llamando a su funcion

// console.log(result);

// console.log({ connection });

// strings de queries

const getQuery = async ({ name }) => {
  const QUERIES = {
    genres_movies: `
      SELECT name , title FROM movie_genre JOIN genres ON movie_genre.genre_id = genres.id_genre JOIN movies ON movies.id = movie_genre.movie_id;
      `,
  };

  if (!QUERIES[name]) {
    return `El argumento ${name} no existe en el objeto de queries`;
  }

  return QUERIES[name];
};

//funcion de errores
const createError = async ({ msg, statusCode }) => {
  const schemaError = {
    message: msg,
    responseStatus: statusCode,
  };
  return schemaError;
};

export class MovieModel {
  // usaremos metodos estaticos, para manejar las acciones de este recurso y su logica, y no poner en el otro fichero todo en medio y ver de donde salen y se filtran los datos
  static getAll = async ({ genre }) => {
    // esto lo necesitamos tengamos o no el genero para filtrar

    const queryString = await getQuery({ name: "genres_movies" });
    const [genres] = await connection.query(queryString);

    const GENRES = {}; // <-- container de los generos

    // console.log({ genres });
    genres.map(({ name, title }) => {
      const lowerCaseTitle = title.toLowerCase();
      if (!GENRES[lowerCaseTitle]) {
        GENRES[lowerCaseTitle] = new Set(); // <-- un Set para no repetir datos
        GENRES[lowerCaseTitle].add(name);
      }

      GENRES[lowerCaseTitle].add(name);
    });

    // si tenemos el genero para filtrar

    if (genre) {
      try {
        const lowerCaseGenre = genre.toLowerCase(); // <-- para no tener problemas de safe-sensitive
        // console.log(lowerCaseGenre);
        // buscar solo las movies con ese genero
        const [result] = await connection.query(
          `
            SELECT BIN_TO_UUID(movies.id) AS id, 
                   movies.title,
                   genres.name AS genre, director, duration, rate, poster
            FROM movies
            JOIN movie_genre ON movies.id = movie_genre.movie_id
            JOIN genres ON movie_genre.genre_id = genres.id_genre
            WHERE genres.name = ?
`,
          [lowerCaseGenre]
        );

        // console.log({ result });
        // console.log(GENRES);

        // consultar y filtrar solo las relaciones de movies que cumplan con ese contrato
        const lastData = result.map((movie) => {
          const generos = GENRES[movie.title.toLowerCase()];

          return {
            ...movie,
            genre: [...generos],
          };
        });

        // retornar ya la informacion completa

        return lastData;

        // para almacenar los generos de cada una de las peliculas
      } catch (e) {
        console.error("Error al hacer la peticion", e);
      }
    }

    // si no tenemos el genero

    // consiguiendo los generos

    try {
      const [result, tableInfo] = await connection.query(
        `SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, poster, rate FROM movies  LIMIT 10`
      ); // <-- estamos ejecutando una consulta SQL desde javascript

      // console.log(result); // <-- la base devuelve una tupla con la informacion que le pedimos en la consulta y con informacion de la tabla

      // const [genres] = await connection.query(`SELECT gener`);

      const lastResult = result.map((movie) => {
        // console.log(GENRES);
        const generos = GENRES[movie.title.toLowerCase()] ?? [];

        // <-- conseguir del objeto los generos correspondientes al titulo de la movie
        // console.log({ generos });
        // mutar la informacion para introducir los generos de la query
        return {
          ...movie,
          genre: [...generos],
        };
      });

      return lastResult;
    } catch (e) {
      console.error("Error al hacer la query a la base de datos ❌.", e);
    }
  };

  static async getById({ id }) {
    // conseguir las movies por su id

    const [result, tableInfo] = await connection.query(
      `SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, poster, rate FROM movies WHERE BIN_TO_UUID(id) = ? LIMIT 10`,
      [id] // <-- esta es la manera en que debemos siempre colocar datos en una consulta, para prevenir sql injection, cada "?" sera remplazado por cada elemento del array en orden
    );

    const [genres] = await connection.query(
      `SELECT name ,title FROM movie_genre JOIN genres ON movie_genre.genre_id = genres.id_genre JOIN movies ON movies.id = movie_genre.movie_id WHERE movies.id = UUID_TO_BIN(?);`,
      [id]
    );

    const GENRES = {};

    if (genres.length > 1) {
      genres.forEach((movie) => {
        if (!GENRES[movie.title]) {
          GENRES[movie.title] = [];
          GENRES[movie.title].push(movie.name);
        } else {
          GENRES[movie.title].push(movie.name);
        }
      });
    }

    const lastGenres = GENRES[genres[0].title];

    return {
      ...result[0],
      genre: lastGenres,
    };
  }

  static async create(movieShape) {
    // podemos llamar a sql y que nos retorne un dato que queremos
    // const [result] = await connection.query(`SELECT UUID() AS id`);
    // console.log(result);

    try {
      const { title, director, duration, rate, poster, year, genre } =
        movieShape;

      const [result] = await connection.query(`SELECT UUID() AS id`);
      const [{ id }] = result; // del primer elemento saco la propiedad "id"
      // console.log(id);

      // hacer la conexion de los generos

      // console.log(genre);

      // CONSEGUIR LOS ID DE CADA UNO DE LOS GENEROS

      const idGenres = {};

      genre.map((genre) => {
        idGenres[genre] = "";
      });

      const [genres_id] = await connection.query(`
        SELECT id_genre, name FROM genres LIMIT 15
        `);

      const RESULT = genres_id.filter(({ name }) => {
        if (name in idGenres) {
          return name;
        }
      });

      // insertar la movie
      const [insertResult] = await connection.query(
        `
        INSERT INTO movies (id ,title, year, director, duration, poster, rate)
        VALUES
        (UUID_TO_BIN("${id}") ,?, ?, ?, ?, ?, ?);`,
        [title, year, director, duration, poster, rate]
      ); // <-- los "?" hacen una interpolacion, remplazando los valores del array en orden (por buena practica)

      // console.log(RESULT); // tengo los id y el nombre de los generos

      // almacenar en una lista los generos de esa movie

      // hacer la insercion de el enlace de las movies

      for (const { id_genre } of RESULT) {
        await connection.query(`
    INSERT INTO movie_genre(movie_id, genre_id)
    VALUES (UUID_TO_BIN("${id}"), ${id_genre});
  `);
      }

      // // console.log(insertResult); // devuelve informacion sobre el nuevo objeto que se creo

      const [newMovie] = await connection.query(
        `SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, rate, poster FROM movies WHERE id = UUID_TO_BIN("${id}");`
      );

      return {
        ...newMovie[0],
        genre: genre,
      };
    } catch (error) {
      return createError({ msg: error.message, statusCode: 500 });
    }
  }

  static async update({ id }, movieShape) {
    console.log(typeof id);
    const newProps = Object.keys(movieShape);
    let genreArray = []; // <--- lista que alamcena los generos

    let resultUpdate;
    for (const newItem of newProps) {
      if (newItem !== "genre") {
        [resultUpdate] = await connection.query(`
        UPDATE movies
        SET ${newItem} = ${movieShape[newItem]}
        WHERE id = UUID_TO_BIN("${id}")
     `);
      }
      if (newItem === "genre") {
        genreArray = movieShape[newItem];

        // conseguir los id de esos generos y eliminar los antiguos

        await connection.query(`
        DELETE FROM movie_genre
        WHERE movie_id = UUID_TO_BIN("${id}")
        `);

        // agregar las nuevas conexiones

        // 1) conseguir el id de los nuevos generos
        let resultData = [];
        for (let genreName of genreArray) {
          // consultar los id

          const [data] = await connection.query(
            `SELECT id_genre FROM genres
            WHERE name = ?`,
            [genreName]
          );

          resultData.push(...data);
        }

        // console.log(resultData);

        let RESULT = [];
        for (let { id_genre } of resultData) {
          // console.log(id_genre); // <-- numero de ID

          // hacer el insert
          const [insertResult] = await connection.query(
            `INSERT INTO movie_genre(movie_id, genre_id)VALUES (UUID_TO_BIN(?), ?)`,
            [id, id_genre]
          );

          RESULT.push(insertResult);
        }
      }
    }
    // retornar la movie con sus nuevas caracteristicas

    const [updatedMovie] = await connection.query(
      `SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, rate, poster FROM movies WHERE id = UUID_TO_BIN(?);`,
      [id]
    );

    const newMovie = {
      ...updatedMovie[0], // <-- el primer resultado de la query
      genre: genreArray,
    };

    return newMovie;
  }

  static async delete({ id }) {
    if (!id) return { message: "Id was not provided", error: true };

    // borrar primero las relaciones de esa movie

    await connection.query(
      `DELETE FROM movie_genre
      WHERE movie_id = UUID_TO_BIN(?)`,
      [id]
    );
    // eliminar la movie

    await connection.query(
      `DELETE FROM movies
      WHERE id = UUID_TO_BIN(?);
      `,
      [id]
    );

    // mostrar las demas movies

    const [allMovies] = await connection.query(`
       SELECT BIN_TO_UUID(id) AS id, title, year, director, duration, poster, rate FROM movies  LIMIT 10
      `);

    if (allMovies) {
      const queryString = await getQuery({ name: "genres_movies" });
      const [genres] = await connection.query(queryString);
      // console.log(genres);

      const GENRES = {}; // <-- container de los generos

      // console.log({ genres });
      genres.map(({ name, title }) => {
        const lowerCaseTitle = title.toLowerCase();
        if (!GENRES[lowerCaseTitle]) {
          GENRES[lowerCaseTitle] = new Set(); // <-- un Set para no repetir datos
          GENRES[lowerCaseTitle].add(name);
        }

        GENRES[lowerCaseTitle].add(name);
      });

      const lastResult = allMovies.map((movie) => {
        // console.log(GENRES);
        const generos = GENRES[movie.title.toLowerCase()] ?? [];

        // <-- conseguir del objeto los generos correspondientes al titulo de la movie
        // console.log({ generos });
        // mutar la informacion para introducir los generos de la query
        return {
          ...movie,
          genre: [...generos],
        };
      });

      return lastResult;
    }
  }
}
