export class InputManager {
  constructor(canvas, getWorldPosition) {
    this.horizontal = 0;
    this.vertical = 0;
    this.pointerX = 0;
    this.pointerY = 0;
    this.hasPointer = false;
    this.keys = new Set();
    this.getWorldPosition = getWorldPosition;

    canvas.addEventListener("pointerdown", (event) => {
      canvas.setPointerCapture?.(event.pointerId);
      this.setPointer(event);
    });
    canvas.addEventListener("pointermove", (event) => this.setPointer(event));
    canvas.addEventListener("pointerup", () => { this.hasPointer = false; });
    canvas.addEventListener("pointercancel", () => { this.hasPointer = false; });
    window.addEventListener("keydown", (event) => this.setKey(event, true));
    window.addEventListener("keyup", (event) => this.setKey(event, false));
  }

  setPointer(event) {
    const point = this.getWorldPosition(event);
    this.pointerX = point.x;
    this.pointerY = point.y;
    this.hasPointer = true;
  }

  setKey(event, pressed) {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "a", "d", "w", "s"].includes(event.key)) event.preventDefault();
    pressed ? this.keys.add(event.key) : this.keys.delete(event.key);
    this.horizontal = Number(this.keys.has("ArrowRight") || this.keys.has("d")) - Number(this.keys.has("ArrowLeft") || this.keys.has("a"));
    this.vertical = Number(this.keys.has("ArrowDown") || this.keys.has("s")) - Number(this.keys.has("ArrowUp") || this.keys.has("w"));
  }
}
