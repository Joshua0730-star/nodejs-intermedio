import { parentPort } from "worker_threads";

// parentPort: es una propiedad que muestra informacion sobre el proceso principal (hilo principal /padre)

console.log(parentPort);

let total = 0;

for (let i = 0; i <= 20_000_000_000; i++) {
  total++;
}

parentPort.postMessage(total);
