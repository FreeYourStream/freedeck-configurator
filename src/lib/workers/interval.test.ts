import { afterEach, expect, it, vi } from "vitest";

import * as interval from "./interval";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("keeps independent timers and ignores callbacks after one is stopped", () => {
  class TestWorker {
    static instance: TestWorker;
    onmessage?: (event: MessageEvent<string>) => void;
    postMessage = vi.fn();

    constructor() {
      TestWorker.instance = this;
    }
  }
  vi.stubGlobal("Worker", TestWorker);

  const first = vi.fn();
  const second = vi.fn();
  const firstId = interval.setInterval(first, 80);
  const secondId = interval.setInterval(second, 1000);
  const worker = TestWorker.instance;

  expect(worker.postMessage).toHaveBeenCalledWith({
    type: "start",
    id: firstId,
    delay: 80,
  });
  expect(worker.postMessage).toHaveBeenCalledWith({
    type: "start",
    id: secondId,
    delay: 1000,
  });

  worker.onmessage?.(new MessageEvent("message", { data: firstId }));
  worker.onmessage?.(new MessageEvent("message", { data: secondId }));
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);

  interval.clearInterval(firstId);
  expect(worker.postMessage).toHaveBeenCalledWith({
    type: "stop",
    id: firstId,
  });
  worker.onmessage?.(new MessageEvent("message", { data: firstId }));
  worker.onmessage?.(new MessageEvent("message", { data: secondId }));
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(2);
  interval.clearInterval(secondId);
});
