// como usar varios hilos de proceso
// console.log(process); // NUMBER_OF_PROCESSORS, en variables de entorno para saber cuantos nucleos tienes

import express from "express";

import { Worker } from "worker_threads";

const PORT = 3000;

const app = express();

app.get("/no-bloqueante", (req, res) => {
  res.status(200).send("estas en la pagina no bloqueante");
});

app.get("/bloqueante", (req, res) => {
  const worker = new Worker("./worker.js");

  worker.on("message", (data) => {
    res.status(200).send(data);
  });

  worker.on("error", (err) => {
    res.status(404).send("hubo un error", err);
  });
});

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});
