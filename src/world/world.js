import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.164.1/build/three.module.js";

export class World {
  constructor(scene) {
    this.scene = scene;

    // Terrain chunks (bigger chunkSize = fewer chunks = faster)
    this.chunkSize = 48;
    this.renderRadius = 2; // 2 => 5x5 chunks loaded
    this.resolution = 48;  // segments per chunk (smoothness). Keep ~= chunkSize.

    this.chunks = new Map(); // "cx,cz" => chunk
    this._height = (x, z) => {
      // You can tweak these to change planet style
      const n = Math.sin(x * 0.06) * 5.0 + Math.cos(z * 0.05) * 4.0;
      const n2 = Math.sin((x + z) * 0.03) * 7.0;
      return Math.floor(2 + n + n2);
    };

    // Alien terrain material
    this.terrainMat = new THREE.MeshStandardMaterial({
      color: 0x2cffc6,
      roughness: 0.95,
      metalness: 0.05,
      emissive: 0x071a12,
      emissiveIntensity: 0.35,
      flatShading: false,
    });
  }

  generateSpawnArea(playerPos = { x: 0, z: 0 }) {
    this.update(playerPos);
  }

  update(playerPos) {
    const cx = Math.floor(playerPos.x / this.chunkSize);
    const cz = Math.floor(playerPos.z / this.chunkSize);

    const needed = new Set();

    for (let dz = -this.renderRadius; dz <= this.renderRadius; dz++) {
      for (let dx = -this.renderRadius; dx <= this.renderRadius; dx++) {
        const ncx = cx + dx;
        const ncz = cz + dz;
        const key = `${ncx},${ncz}`;
        needed.add(key);

        if (!this.chunks.has(key)) {
          const chunk = this._createChunk(ncx, ncz);
          this.chunks.set(key, chunk);
          this.scene.add(chunk.mesh);
        }
      }
    }

    // unload far chunks
    for (const [key, chunk] of this.chunks) {
      if (!needed.has(key)) {
        this.scene.remove(chunk.mesh);
        chunk.mesh.geometry.dispose();
        // material is shared, don't dispose it
        this.chunks.delete(key);
      }
    }
  }

  _createChunk(cx, cz) {
    const size = this.chunkSize;
    const seg = this.resolution;

    const baseX = cx * size;
    const baseZ = cz * size;

    // Plane centered at chunk origin
    const geo = new THREE.PlaneGeometry(size, size, seg, seg);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;

    // Modify vertices
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + baseX;
      const z = pos.getZ(i) + baseZ;
      const y = this._height(x, z);
      pos.setY(i, y);
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();

    const mesh = new THREE.Mesh(geo, this.terrainMat);
    mesh.position.set(baseX + size / 2, 0, baseZ + size / 2);

    // Mark for raycast/scanner later
    mesh.userData.isTerrain = true;

    return { cx, cz, mesh };
  }

  // Used by player collision
  groundHeightAt(x, z) {
    return this._height(Math.round(x), Math.round(z));
  }

  // (Optional) If your game.js still asks for raycastTargets()
  raycastTargets() {
    const arr = [];
    for (const [, c] of this.chunks) arr.push(c.mesh);
    return arr;
  }
}