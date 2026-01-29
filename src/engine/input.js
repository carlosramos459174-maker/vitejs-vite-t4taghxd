export class Input {
  constructor(canvas) {
    this.canvas = canvas;

    // Keyboard
    this.keys = new Set();

    // Mouse movement
    this.mouseDx = 0;
    this.mouseDy = 0;
    this.pointerLocked = false;

    // Mouse buttons (0 left, 2 right)
    this._mouseDown = new Set();
    this._mousePressed = new Set();

    // Keyboard
    window.addEventListener("keydown", (e) => this.keys.add(e.code));
    window.addEventListener("keyup", (e) => this.keys.delete(e.code));

    // Prevent right-click menu (so RMB can place blocks)
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());

    // Mouse buttons
    window.addEventListener("mousedown", (e) => {
      this._mouseDown.add(e.button);
      this._mousePressed.add(e.button); // one-frame press
    });
    window.addEventListener("mouseup", (e) => {
      this._mouseDown.delete(e.button);
    });

    // Click canvas to lock pointer (desktop)
    canvas.addEventListener("click", async () => {
      if (document.pointerLockElement !== canvas) {
        try {
          await canvas.requestPointerLock();
        } catch {}
      }
    });

    document.addEventListener("pointerlockchange", () => {
      this.pointerLocked = document.pointerLockElement === canvas;
    });

    // Mouse look (desktop)
    window.addEventListener("mousemove", (e) => {
      if (!this.pointerLocked) return;
      this.mouseDx += e.movementX;
      this.mouseDy += e.movementY;
    });

    // Touch look (mobile)
    let dragging = false;
    let lastX = 0,
      lastY = 0;

    canvas.addEventListener(
      "touchstart",
      (e) => {
        dragging = true;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!dragging) return;
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;
        this.mouseDx += (x - lastX) * 1.2;
        this.mouseDy += (y - lastY) * 1.2;
        lastX = x;
        lastY = y;
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchend",
      () => {
        dragging = false;
      },
      { passive: true }
    );
  }

  down(code) {
    return this.keys.has(code);
  }

  consumeMouseDelta() {
    const dx = this.mouseDx;
    const dy = this.mouseDy;
    this.mouseDx = 0;
    this.mouseDy = 0;
    return { dx, dy };
  }

  // true only once when pressed
  consumeMousePressed(button) {
    const had = this._mousePressed.has(button);
    this._mousePressed.delete(button);
    return had;
  }
}