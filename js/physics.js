const PHYSICS = {
  gravity: 960,
  maxFallSpeed: 540,
  groundAccel: 1850,
  airAccel: 1200,
  groundFriction: 14,
  airDrag: 3.5,
  maxSpeed: 235,
  jumpForce: -410,
  airCurrentLift: -135,
  coyoteTime: 0.12, // Grace period to jump right after leaving an island
  jumpBufferTime: 0.12 // Buffer jump press right before landing
};

function applyHorizontalPhysics(entity, inputDir, dt) {
  const accel = entity.grounded ? PHYSICS.groundAccel : PHYSICS.airAccel;
  const drag = entity.grounded ? PHYSICS.groundFriction : PHYSICS.airDrag;

  if (inputDir !== 0) {
    entity.vx += inputDir * accel * dt;
    entity.vx = Math.max(-PHYSICS.maxSpeed, Math.min(PHYSICS.maxSpeed, entity.vx));
  } else {
    entity.vx *= Math.exp(-drag * dt);
    if (Math.abs(entity.vx) < 4) {
      entity.vx = 0;
    }
  }
}

function applyGravity(entity, dt) {
  entity.vy += PHYSICS.gravity * dt;
  if (entity.vy > PHYSICS.maxFallSpeed) {
    entity.vy = PHYSICS.maxFallSpeed;
  }
}

function updateLandingPhysics(entity, wasGrounded, landedIsland, dt) {
  // Smoothly recover squash & stretch toward (1, 1)
  entity.squashX += (1 - entity.squashX) * Math.min(1, dt * 14);
  entity.squashY += (1 - entity.squashY) * Math.min(1, dt * 14);

  if (landedIsland) {
    entity.coyoteTimer = PHYSICS.coyoteTime;
    if (!wasGrounded) {
      // Bouncy landing squash
      entity.squashX = 1.24;
      entity.squashY = 0.78;
    }
  } else {
    entity.coyoteTimer = Math.max(0, entity.coyoteTimer - dt);
  }
}

window.PHYSICS = PHYSICS;
window.applyHorizontalPhysics = applyHorizontalPhysics;
window.applyGravity = applyGravity;
window.updateLandingPhysics = updateLandingPhysics;
