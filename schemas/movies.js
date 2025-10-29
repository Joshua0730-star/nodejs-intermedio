// Con zod vamos a definir un esquema del objeto que queremos obtener y los tipos de datos que esperamos recibir
import z from "zod";

// Es importante destacara que los datos que no se esten validando seran ignorados por ella misma, por lo cual no tendra acceso a modificarse
const schema = z.object({
  // Aqui definimos la forma del objeto
  id: z
    .string()
    .uuid({
      message: "Solo se aceptan formatos de UUID",
    })
    .optional(),

  title: z.string({
    invalid_type_error: "Movie Title must be a string", // <--- especifica el output para manejar en caso de que haya un tipo de dato invalido en esta prop y validacion
    required_error: "Movie title is required",
  }),
  year: z.number().int().positive().min(1900).max(2026), // <--- con esto lo queremos decir a concatenar todos estas validaciones, es que sea un numero entero positivo, y que tenga un rango desde el numero 1900 hasta el numero 2026

  director: z.string(),
  duration: z.number().positive().int(),
  rate: z.number().min(0).max(10).default(5), // default(value) pone un valor por defecto, haciendo esta propiedad opcional en la validacion
  poster: z.string().url({
    message: "Poster must be an url!",
  }), // <-- zod es muy configurable ,y puedes hacer validaciones de todo tipo

  // Caso especial cuando hay un numero limitado de opciones y validamos para que no nos inyecten algo que no tiene sentido

  genre: z.array(
    z.enum(
      [
        // Validamos que dentro del array pueden solo haber estos posibles valores
        "Action",
        "Adventure",
        "Comedy",
        "Drama",
        "Fantasy",
        "Horror",
        "Thriller",
        "Crime",
        "Sci-Fi",
        "Animation",
        "Biography",
      ],
      {
        required_error: "This field is required",
        invalid_type_error: "Genre must be an array of enum genre",
      }
    )
  ),
});

// Creamos una funcion para validar

export function validateMovie(object) {
  return schema.safeParse(object); // <--- esto evaluara el parametro recibido en la funcion segun el esquema y las validaciones de tipos de datos que tiene y lo comparara con lo que quiere parsear
}

// safeParse(): nos permite manejar un poco mejor los errores , ya que si hay una falla retorna un objeto con informacion donde podriamos manejar el error de una mejor forma (tambien tiene una forma asincrona safeParseAsync()

export function validatePartialMovie(shape) {
  return schema.partial().safeParse(shape); // Para actualizar una pelicula en caso de que no sea todo el objeto
}
