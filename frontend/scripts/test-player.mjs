import assert from "node:assert/strict";
import { PerspectiveCamera, Vector3 } from "three";
import { Capsule } from "three/examples/jsm/math/Capsule.js";
import { Player } from "../src/static/pages/threeD_relaxComp/playerController.js";

// Exercise movement without requiring browser pointer-lock events.
const player = Object.create(Player.prototype);
Object.assign(player, {
    camera: new PerspectiveCamera(), controls: {isLocked: true},
    spawn: new Vector3(), keys: new Set(["KeyW", "ShiftLeft"]),
    velocity: new Vector3(), direction: new Vector3(), forward: new Vector3(),
    right: new Vector3(), movement: new Vector3(),
    collider: new Capsule(new Vector3(0, 0.3, 0), new Vector3(0, 1.5, 0), 0.3),
    world: {capsuleIntersect: () => false},
    walkSpeed: 3, runSpeed: 5, gravity: 0, stamina: 100, exhausted: false
});
player.move(0.1);
assert.equal(player.velocity.z, -5);
assert.ok(player.stamina < 100);
while (!player.exhausted) player.move(0.1);
assert.equal(player.stamina, 0);
player.move(0.1);
assert.equal(player.velocity.z, -3);
player.keys.clear();
for (let i = 0; i < 100; i++) player.move(0.1);
assert.equal(player.stamina, 100);
assert.equal(player.exhausted, false);
player.stamina = 50;
player.controls.isLocked = false;
player.update(0.1);
assert.ok(player.stamina > 50);
console.log("PASS: sprint drain, exhaustion, walking fallback, recovery and paused recovery");
