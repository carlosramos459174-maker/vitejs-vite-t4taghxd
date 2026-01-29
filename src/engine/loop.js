export class Loop {
  constructor(onUpdate, onRender) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;

    this.running = false;
    this.lastTime = 0;

    this.tick = (time) => {
      if (!this.running) return;

      const now = time / 1000;
      const dt = Math.min(0.033, now - this.lastTime);
      this.lastTime = now;

      this.onUpdate(dt);
      this.onRender();

      requestAnimationFrame(this.tick);
    };
  }

  start() {
    this.running = true;
    this.lastTime = performance.now() / 1000;
    requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
  }
}