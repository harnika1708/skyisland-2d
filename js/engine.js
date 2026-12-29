class GameEngine {
  constructor(canvas, { onUpdate, onRender } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onUpdate = typeof onUpdate === "function" ? onUpdate : () => {};
    this.onRender = typeof onRender === "function" ? onRender : () => {};

    this.rafId = null;
    this.isRunning = false;
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.deltaTime = 0;
    this.maxDeltaTime = 0.05; // Clamp dt to 50ms for stable simulation
    this.fps = 0;

    this.keys = new Set();
    this._loop = this._loop.bind(this);
    this._handleKeyDown = this._handleKeyDown.bind(this);
    this._handleKeyUp = this._handleKeyUp.bind(this);
  }

  init() {
    this.lastTimestamp = 0;
    this.elapsedTime = 0;
    this.deltaTime = 0;
    this.fps = 0;

    window.addEventListener("keydown", this._handleKeyDown);
    window.addEventListener("keyup", this._handleKeyUp);
    this.clear();
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    if (!this.isRunning) return;
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  destroy() {
    this.stop();
    window.removeEventListener("keydown", this._handleKeyDown);
    window.removeEventListener("keyup", this._handleKeyUp);
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  isKeyDown(code) {
    return this.keys.has(code);
  }

  _handleKeyDown(event) {
    this.keys.add(event.code);
  }

  _handleKeyUp(event) {
    this.keys.delete(event.code);
  }

  update(dt) {
    this.onUpdate(dt, this);
  }

  render() {
    this.clear();
    this.onRender(this.ctx, this);
  }

  _loop(timestamp) {
    if (!this.isRunning) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;

    const dt = Math.min(Math.max(rawDt, 0), this.maxDeltaTime);
    this.deltaTime = dt;
    this.elapsedTime += dt;
    this.fps = rawDt > 0 ? Math.round(1 / rawDt) : 0;

    this.update(dt);
    this.render();

    this.rafId = requestAnimationFrame(this._loop);
  }
}

window.GameEngine = GameEngine;
