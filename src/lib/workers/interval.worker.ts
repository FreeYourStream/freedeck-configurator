/// <reference lib="webworker" />

export type IntervalMessage =
  | { type: "start"; id: string; delay: number }
  | { type: "stop"; id: string };

declare const self: DedicatedWorkerGlobalScope;

const intervals = new Map<string, number>();

self.addEventListener("message", (event: MessageEvent<IntervalMessage>) => {
  const message = event.data;
  if (message.type === "start") {
    const timer = self.setInterval(() => self.postMessage(message.id), message.delay);
    intervals.set(message.id, timer);
  } else {
    const timer = intervals.get(message.id);
    if (timer !== undefined) {
      self.clearInterval(timer);
      intervals.delete(message.id);
    }
  }
});
