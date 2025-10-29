import { createRequire } from "node:module";

const require = createRequire(import.meta.url); // la direccion de este script
export const readJSON = (path) => require(path);
