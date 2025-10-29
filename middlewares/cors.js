// para manejar el tema del cors
import cors from "cors";
const ACCEPTED_ORIGINS = [
  "http://localhost:8080",
  "http://localhost:4321",
  "http://miweb.com",
  "http://localhost:3000",
];

export const corsMiddleware = ({ acceptedOrigins = ACCEPTED_ORIGINS } = {}) =>
  cors({
    origin: [...ACCEPTED_ORIGINS],
  });
