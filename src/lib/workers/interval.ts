import type { IntervalMessage } from "./interval.worker";

const callbacks = new Map<string, () => void>();
let nextId = 0;
let worker: Worker | undefined;

const getWorker = () => {
  if (!worker) {
    worker = new Worker(new URL("./interval.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (event: MessageEvent<string>) => {
      callbacks.get(event.data)?.();
    };
  }
  return worker;
};

export const setInterval = (callback: () => void, delay: number): string => {
  const intervalWorker = getWorker();
  const id = String(++nextId);
  callbacks.set(id, callback);
  const message: IntervalMessage = { type: "start", id, delay };
  intervalWorker.postMessage(message);
  return id;
};

export const clearInterval = (id: string) => {
  callbacks.delete(id);
  const message: IntervalMessage = { type: "stop", id };
  getWorker().postMessage(message);
};
