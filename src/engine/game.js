import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";
import { Loop } from "./loop.js";
import { Input } from "./input.js";
import { World } from "../world/world.js";
import { Player } from "../entities/player.js";
import { HUD } from "../ui/hud.js";

// Must be AFTER imports
const RAY = new THREE.Raycaster();
const V2 = new THREE.Vector2(0, 0); // center of screen

export class Game {
  constructor({ canvas, uiRoot }) {
    this.canvas = canvas;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x1b0830);
    this.scene.fog = new THREE.Fog(0x1b0830, 40, 260);

    // Camera
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1200);
    this.camera.position.set(0, 3, 6);

    // Lights (alien vibe)
    const sun = new THREE.DirectionalLight(0xffffff, 1.0);
    sun.position.set(60, 90, 40);
    this.scene.add(sun);

    const ambient = new THREE.AmbientLight(0x9cc7ff, 0.35);
    this.scene.add(ambient);

    const rim = new THREE.DirectionalLight(0x66ffcc, 0.25);
    rim.position.set(-40, 25, -60);
    this.scene.add(rim);

    // Systems
    this.input = new Input(this.canvas);
    this.world = new World(this.scene);
    this.player = new Player(this.camera, this.input, this.world);
    this.hud = new HUD(uiRoot, this.player);

    // Resize handling
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", this._onResize);
    this._onResize();

    // Game loop
    this.loop = new Loop((dt) => this.update(dt), () => this.render());
  }

  start() {
    // Build initial terrain around the player
    this.world.generateSpawnArea(this.player.pos);
    this.loop.start();
  }

  update(dt) {
    this.player.update(dt);

    // Keep terrain generating around player
    this.world.update(this.player.pos);

    // OPTIONAL: safe click interaction placeholder (no breaking)
    // This is here so clicks won't freeze anything, and we can turn it into a scanner.
    const scanPressed = this.input.consumeMousePressed?.(0);
    if (scanPressed) {
      RAY.setFromCamera(V2, this.camera);
      const hits = RAY.intersectObjects(this.world.raycastTargets?.() ?? [], false);
      const hit = hits[0];
      if (hit) {
        // Later: scanner ping / resource detection / beacon placement
        // For now: do nothing (but it's safe)
      }
    }

    this.hud.update();
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}