export class HUD {
  constructor(uiRoot, player) {
    this.player = player;

    this.el = document.createElement("div");
    this.el.className = "hud";

    this.cross = document.createElement("div");
    this.cross.className = "crosshair";

    uiRoot.appendChild(this.el);
    uiRoot.appendChild(this.cross);
  }

  update() {
    const p = this.player;

    this.el.innerHTML = `
      <div><b>Voxel Survival</b></div>
      <div>Health: ${Math.round(p.health)}</div>
      <div>Hunger: ${Math.round(p.hunger)}</div>
      <div>${p.onGround ? "On ground" : "In air"}</div>
      <div style="opacity:.8;margin-top:6px">WASD move • Shift sprint • Space jump</div>
      <div style="opacity:.8">Click to lock mouse (desktop) • Drag to look (mobile)</div>
    `;
  }
}