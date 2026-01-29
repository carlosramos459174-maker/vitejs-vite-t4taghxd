import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";
const GROUND_RAY = new THREE.Raycaster();
const DOWN = new THREE.Vector3(0,-1,0);
export class Player {
  constructor(camera, input, world) {
    this.camera = camera;
    this.input = input;
    this.world = world;

    // Player position + velocity (position is feet position)
    this.pos = new THREE.Vector3(0, 8, 0);
    this.vel = new THREE.Vector3(0, 0, 0);

    // Look angles
    this.yaw = 0;
    this.pitch = 0;

    // Movement tuning
    this.speed = 7.0;
    this.sprint = 11.0;
    this.jumpVel = 6.5;
    this.gravity = -18;

    this.onGround = false;

    // Survival stats (placeholder)
    this.health = 100;
    this.hunger = 100;
  }

  update(dt) {
    // Mouse / touch look
    const { dx, dy } = this.input.consumeMouseDelta();
    const sensitivity = 0.0022;

    this.yaw -= dx * sensitivity;
    this.pitch -= dy * sensitivity;
    this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch));

    // Apply rotation (YXZ = FPS style)
    this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ");

    // Direction vectors based on camera
    const forward = new THREE.Vector3(0, 0, -1).applyEuler(this.camera.rotation);
    forward.y = 0;
    forward.normalize();

    const right = new THREE.Vector3(1, 0, 0).applyEuler(this.camera.rotation);
    right.y = 0;
    right.normalize();

    // WASD movement
    const move = new THREE.Vector3();
    if (this.input.down("KeyW")) move.add(forward);
    if (this.input.down("KeyS")) move.sub(forward);
    if (this.input.down("KeyD")) move.add(right);
    if (this.input.down("KeyA")) move.sub(right);

    const sprinting = this.input.down("ShiftLeft") || this.input.down("ShiftRight");
    const targetSpeed = sprinting ? this.sprint : this.speed;

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(targetSpeed);
    }

    // Simple horizontal velocity
    this.vel.x = move.x;
    this.vel.z = move.z;

    // Gravity
    this.vel.y += this.gravity * dt;

    // Jump
    if (this.onGround && this.input.down("Space")) {
      this.vel.y = this.jumpVel;
      this.onGround = false;
    }

    // Integrate position
    this.pos.addScaledVector(this.vel, dt);

  // Ground collision (raycast against terrain mesh)
GROUND_RAY.set(
  new THREE.Vector3(this.pos.x, this.pos.y + 1, this.pos.z),
  DOWN
);

const hits = GROUND_RAY.intersectObjects(
  this.world.raycastTargets(),
  false
);

if (hits.length > 0) {
  const hit = hits[0];
  const groundY = hit.point.y;
  const footOffset = 1.01;

  if (this.pos.y <= groundY + footOffset) {
    this.pos.y = groundY + footOffset;
    this.vel.y = 0;
    this.onGround = true;
  } else {
    this.onGround = false;
  }
} else {
  this.onGround = false;
}

    // Camera follows player (first-person)
    const eyeHeight = 1.7;
    this.camera.position.set(this.pos.x, this.pos.y + eyeHeight, this.pos.z);

    // Basic survival drain (placeholder)
    this.hunger = Math.max(0, this.hunger - dt * 0.6);
    if (this.hunger <= 0) this.health = Math.max(0, this.health - dt * 2.0);
  }
}