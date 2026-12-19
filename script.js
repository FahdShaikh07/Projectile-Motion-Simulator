// =====================================================
// PROJECTILE MOTION SIMULATOR - script.js
// =====================================================
// This file has 4 sections:
//   1. PAGE ELEMENTS - grab things from the HTML
//   2. PHYSICS       - the math (no drawing here)
//   3. ANIMATION     - drawing on the canvas
//   4. CONTROLS      - sliders and buttons
// =====================================================


// =====================================================
// 1. PAGE ELEMENTS
// =====================================================
// Store each HTML element in a variable so we can use it later.

var velocitySlider = document.getElementById("velocitySlider");
var angleSlider = document.getElementById("angleSlider");
var gravitySlider = document.getElementById("gravitySlider");

var velocityValue = document.getElementById("velocityValue");
var angleValue = document.getElementById("angleValue");
var gravityValue = document.getElementById("gravityValue");

var startButton = document.getElementById("startButton");
var pauseButton = document.getElementById("pauseButton");
var resetButton = document.getElementById("resetButton");

var maxHeightText = document.getElementById("maxHeight");
var timeOfFlightText = document.getElementById("timeOfFlight");
var rangeText = document.getElementById("range");

var canvas = document.getElementById("simCanvas");
var ctx = canvas.getContext("2d"); // "ctx" is the pen we use to draw


// =====================================================
// 2. PHYSICS
// =====================================================
// These functions only do math. They know nothing about the screen.
//   velocity = initial speed in m/s
//   angleDegrees = launch angle in degrees
//   gravity = acceleration due to gravity in m/s^2

// JavaScript's Math.sin and Math.cos use radians, so we convert first.
function degreesToRadians(degrees) {
  return degrees * Math.PI / 180;
}

// Horizontal velocity: Vx = V0 * cos(angle)
function getHorizontalVelocity(velocity, angleDegrees) {
  return velocity * Math.cos(degreesToRadians(angleDegrees));
}

// Vertical (starting) velocity: Vy = V0 * sin(angle)
function getVerticalVelocity(velocity, angleDegrees) {
  return velocity * Math.sin(degreesToRadians(angleDegrees));
}

// Maximum height: H = Vy^2 / (2g)
function calculateMaxHeight(velocity, angleDegrees, gravity) {
  var vy = getVerticalVelocity(velocity, angleDegrees);
  return (vy * vy) / (2 * gravity);
}

// Time of flight: T = 2 * Vy / g
function calculateTimeOfFlight(velocity, angleDegrees, gravity) {
  var vy = getVerticalVelocity(velocity, angleDegrees);
  return (2 * vy) / gravity;
}

// Horizontal range: R = Vx * T
function calculateRange(velocity, angleDegrees, gravity) {
  var vx = getHorizontalVelocity(velocity, angleDegrees);
  var flightTime = calculateTimeOfFlight(velocity, angleDegrees, gravity);
  return vx * flightTime;
}

// Position at time t:
//   x = Vx * t
//   y = Vy * t - 0.5 * g * t^2
function getPosition(velocity, angleDegrees, gravity, t) {
  var vx = getHorizontalVelocity(velocity, angleDegrees);
  var vy = getVerticalVelocity(velocity, angleDegrees);

  var x = vx * t;
  var y = vy * t - 0.5 * gravity * t * t;

  return { x: x, y: y };
}


// =====================================================
// 3. ANIMATION
// =====================================================

// --- Drawing layout (all in canvas pixels) ---
var leftMargin = 60;     // empty space left of the launch point
var rightMargin = 40;
var topMargin = 40;
var bottomMargin = 50;   // space under the ground line for labels
var groundY = canvas.height - bottomMargin; // y pixel of the ground

// --- Simulation state: remembers what is happening right now ---
var isRunning = false;     // is the projectile in flight (or paused mid-flight)?
var isPaused = false;
var currentTime = 0;       // simulated seconds since launch
var lastFrameTime = 0;     // used to measure time between frames
var trajectoryPoints = []; // every position the projectile has passed through
var animationId = null;    // lets us cancel the animation loop

// Values used by the current simulation (copied from the sliders when we start)
var velocity = 30;
var angle = 45;
var gravity = 9.81;
var flightTime = 0;
var timeScale = 1;  // how much faster/slower than real life the animation plays
var scale = 1;      // pixels per meter

// Read the sliders and calculate everything the animation needs.
function readSettings() {
  velocity = parseFloat(velocitySlider.value);
  angle = parseFloat(angleSlider.value);
  gravity = parseFloat(gravitySlider.value);

  var maxHeight = calculateMaxHeight(velocity, angle, gravity);
  var range = calculateRange(velocity, angle, gravity);
  flightTime = calculateTimeOfFlight(velocity, angle, gravity);

  // Choose a scale so the WHOLE flight fits on the canvas.
  // We use the same scale for x and y so the path is not stretched.
  var availableWidth = canvas.width - leftMargin - rightMargin;
  var availableHeight = groundY - topMargin;
  var scaleForWidth = availableWidth / Math.max(range, 1);
  var scaleForHeight = availableHeight / Math.max(maxHeight, 1);
  scale = Math.min(scaleForWidth, scaleForHeight);

  // Real flights can be very short (0.2 s) or long (20 s).
  // We keep the animation between 2 and 8 seconds so it is always watchable.
  var animationSeconds = Math.min(Math.max(flightTime, 2), 8);
  timeScale = flightTime / animationSeconds;
}

// Convert real-world meters into canvas pixels.
function toCanvasX(xMeters) {
  return leftMargin + xMeters * scale;
}

function toCanvasY(yMeters) {
  return groundY - yMeters * scale; // canvas y grows downward, so we subtract
}

// Draw the ground and the labels under it.
function drawGround() {
  // Ground strip
  ctx.fillStyle = "#86efac";
  ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

  // Ground line
  ctx.strokeStyle = "#166534";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();

  // Labels: start (0 m) and where the projectile will land
  var range = calculateRange(velocity, angle, gravity);
  ctx.fillStyle = "#14532d";
  ctx.font = "14px Arial";
  ctx.textAlign = "center";
  ctx.fillText("0 m", toCanvasX(0), groundY + 22);
  ctx.fillText(range.toFixed(1) + " m", toCanvasX(range), groundY + 22);

  // Small marks at the start and landing point
  ctx.strokeStyle = "#166534";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(toCanvasX(0), groundY);
  ctx.lineTo(toCanvasX(0), groundY + 8);
  ctx.moveTo(toCanvasX(range), groundY);
  ctx.lineTo(toCanvasX(range), groundY + 8);
  ctx.stroke();
}

// Draw a faint dashed line showing the full path BEFORE launch,
// so users can see what their slider changes will do.
function drawPreviewPath() {
  ctx.strokeStyle = "rgba(79, 70, 229, 0.35)";
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();

  var steps = 100;
  for (var i = 0; i <= steps; i++) {
    var t = flightTime * i / steps;
    var position = getPosition(velocity, angle, gravity, t);
    var y = Math.max(position.y, 0); // never draw below ground

    if (i === 0) {
      ctx.moveTo(toCanvasX(position.x), toCanvasY(y));
    } else {
      ctx.lineTo(toCanvasX(position.x), toCanvasY(y));
    }
  }

  ctx.stroke();
  ctx.setLineDash([]); // go back to solid lines
}

// Draw the solid path the projectile has actually travelled.
function drawTrajectory() {
  if (trajectoryPoints.length < 2) {
    return;
  }

  ctx.strokeStyle = "#4f46e5";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(toCanvasX(trajectoryPoints[0].x), toCanvasY(trajectoryPoints[0].y));

  for (var i = 1; i < trajectoryPoints.length; i++) {
    ctx.lineTo(toCanvasX(trajectoryPoints[i].x), toCanvasY(trajectoryPoints[i].y));
  }

  ctx.stroke();
}

// Draw the projectile (the ball) and its current position.
function drawProjectile(position) {
  var px = toCanvasX(position.x);
  var py = toCanvasY(position.y);

  // The ball
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.arc(px, py, 9, 0, Math.PI * 2);
  ctx.fill();

  // Text showing the current position
  ctx.fillStyle = "#1e293b";
  ctx.font = "14px Arial";
  ctx.textAlign = "left";
  ctx.fillText(
    "x = " + position.x.toFixed(1) + " m,  y = " + position.y.toFixed(1) + " m",
    20,
    28
  );
}

// Clear the canvas and draw everything again.
// This runs many times per second during the animation.
function drawScene() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawGround();

  // Before/after launch, show the dashed preview. Always show it so
  // users can compare the planned path with the travelled path.
  drawPreviewPath();
  drawTrajectory();

  // Draw the ball at its latest position (or at the launch point)
  if (trajectoryPoints.length > 0) {
    drawProjectile(trajectoryPoints[trajectoryPoints.length - 1]);
  } else {
    drawProjectile({ x: 0, y: 0 });
  }
}

// The animation loop: runs once per frame (about 60 times per second).
function animate(timestamp) {
  if (!isRunning || isPaused) {
    return;
  }

  // How many real seconds passed since the last frame?
  var secondsPassed = (timestamp - lastFrameTime) / 1000;
  lastFrameTime = timestamp;

  // If the browser tab was inactive, don't jump forward too much.
  secondsPassed = Math.min(secondsPassed, 0.1);

  // Move simulated time forward
  currentTime = currentTime + secondsPassed * timeScale;

  // Has the projectile landed?
  if (currentTime >= flightTime) {
    currentTime = flightTime;
    isRunning = false;
  }

  // Use the physics section to find the new position
  var position = getPosition(velocity, angle, gravity, currentTime);
  if (!isRunning) {
    position.y = 0; // land exactly on the ground
  }
  trajectoryPoints.push(position);

  drawScene();

  if (isRunning) {
    animationId = requestAnimationFrame(animate); // ask for the next frame
  } else {
    updateButtons(); // landed: enable Start again
  }
}


// =====================================================
// 4. CONTROLS
// =====================================================

// Show the calculated results in the Results box.
function updateResults() {
  var vel = parseFloat(velocitySlider.value);
  var ang = parseFloat(angleSlider.value);
  var grav = parseFloat(gravitySlider.value);

  maxHeightText.textContent = calculateMaxHeight(vel, ang, grav).toFixed(2);
  timeOfFlightText.textContent = calculateTimeOfFlight(vel, ang, grav).toFixed(2);
  rangeText.textContent = calculateRange(vel, ang, grav).toFixed(2);
}

// Show the numbers next to the sliders.
function updateSliderLabels() {
  velocityValue.textContent = velocitySlider.value;
  angleValue.textContent = angleSlider.value;
  gravityValue.textContent = parseFloat(gravitySlider.value).toFixed(2);
}

// Turn buttons on/off depending on what is happening.
function updateButtons() {
  pauseButton.disabled = !isRunning;
  pauseButton.textContent = isPaused ? "Resume" : "Pause";
}

// Stop everything and go back to the starting picture.
function resetSimulation() {
  cancelAnimationFrame(animationId);
  isRunning = false;
  isPaused = false;
  currentTime = 0;
  trajectoryPoints = [];

  readSettings();
  updateResults();
  updateSliderLabels();
  updateButtons();
  drawScene();
}

// START: launch the projectile from the beginning.
startButton.addEventListener("click", function () {
  resetSimulation();               // clear any old flight first
  isRunning = true;
  lastFrameTime = performance.now();
  updateButtons();
  animationId = requestAnimationFrame(animate);
});

// PAUSE / RESUME: freeze or continue the flight.
pauseButton.addEventListener("click", function () {
  if (!isRunning) {
    return;
  }

  isPaused = !isPaused;

  // Cancel any frame that is already waiting, so we never end up
  // with two animation loops running at the same time.
  cancelAnimationFrame(animationId);

  if (!isPaused) {
    lastFrameTime = performance.now(); // don't count the time we were paused
    animationId = requestAnimationFrame(animate);
  }

  updateButtons();
});

// RESET: go back to the beginning.
resetButton.addEventListener("click", resetSimulation);

// SLIDERS: any change resets the simulation so the new settings
// show up immediately (results, labels and dashed preview path).
velocitySlider.addEventListener("input", resetSimulation);
angleSlider.addEventListener("input", resetSimulation);
gravitySlider.addEventListener("input", resetSimulation);

// Set up the page when it first loads.
resetSimulation();