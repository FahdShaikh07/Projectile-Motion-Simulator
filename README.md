<div align="center">

<img src="assets/projectile-motion-banner.png" alt="Illustration of a projectile following a parabolic path" width="100%">

# Projectile Motion Simulator

**An interactive, browser-based physics simulator for exploring projectile motion.**

Adjust launch velocity, launch angle, and gravity to see how they affect a projectile's path, maximum height, time of flight, and horizontal range.

[View Repository](https://github.com/FahdShaikh07/Projectile-Motion-Simulator)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Demo Preview](#demo-preview)
- [Technology Stack](#technology-stack)
- [Physics and Mathematics](#physics-and-mathematics)
- [How the Simulation Works](#how-the-simulation-works)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Using the Simulator](#using-the-simulator)
- [Assumptions and Limitations](#assumptions-and-limitations)
- [Possible Improvements](#possible-improvements)
- [Contributing](#contributing)
- [Author](#author)

## Overview

The **Projectile Motion Simulator** is a small interactive web application that demonstrates the fundamentals of two-dimensional projectile motion.

A user can change the initial velocity, launch angle, and gravitational acceleration. The application calculates the expected motion and displays a projectile moving along a parabolic trajectory on an HTML canvas. It also presents three useful results: maximum height, total time of flight, and horizontal range.

The project is intended as a learning tool for students who want to connect the equations studied in physics with a visual, interactive example.

## Features

- **Adjustable initial velocity:** Set the launch speed using a slider.
- **Adjustable launch angle:** Change the angle of projection.
- **Adjustable gravity:** Experiment with different gravitational acceleration values.
- **Animated trajectory:** Watch the projectile travel along its calculated path.
- **Trajectory preview:** View a faint preview of the expected path before launching.
- **Playback controls:** Start, pause, and reset the simulation.
- **Live physics results:** Calculate maximum height, time of flight, and horizontal range from the selected values.
- **Canvas rendering:** Draw the projectile and its path using the browser's Canvas API.
- **No framework required:** Built with standard HTML, CSS, and JavaScript.

## Demo Preview

The banner above is an explanatory illustration of the physics concept, not a screenshot of the running application.

To add a real application screenshot:

1. Run the project locally using the instructions below.
2. Capture the browser window showing the simulator.
3. Save the screenshot as `assets/simulator-preview.png`.
4. Add the following Markdown below this paragraph:

```md
![Projectile Motion Simulator interface](assets/simulator-preview.png)
```

## Technology Stack

| Technology | Role |
|---|---|
| HTML5 | Defines the page structure, controls, results, and canvas element. |
| CSS3 | Handles the visual styling and page layout. |
| JavaScript | Reads user input, performs physics calculations, and controls the animation. |
| HTML Canvas API | Draws the ground, trajectory, and moving projectile. |

The project uses vanilla JavaScript and does not require a frontend framework or package manager.

## Physics and Mathematics

The simulator models ideal projectile motion: an object is launched at an angle and moves under the influence of gravity.

The initial velocity is split into two independent components:

- **Horizontal component:** remains constant when air resistance is ignored.
- **Vertical component:** changes over time because of gravitational acceleration.

Let:

- \(v_0\) = initial velocity (m/s)
- \(\theta\) = launch angle
- \(g\) = gravitational acceleration (m/s²)
- \(t\) = elapsed time (s)
- \(x\) = horizontal displacement (m)
- \(y\) = vertical displacement (m)

### 1. Resolve the initial velocity

Horizontal velocity:

\[
v_x = v_0 \cos(\theta)
\]

Initial vertical velocity:

\[
v_y = v_0 \sin(\theta)
\]

JavaScript's trigonometric functions use radians, so the launch angle is converted from degrees before calculating sine and cosine.

### 2. Calculate the projectile's position

Horizontal position:

\[
x(t) = v_0 \cos(\theta)\,t
\]

Vertical position:

\[
y(t) = v_0 \sin(\theta)\,t - \frac{1}{2}gt^2
\]

These equations are evaluated as the simulation advances through time.

### 3. Calculate maximum height

At the highest point, the vertical velocity becomes zero.

\[
H_{\max} = \frac{(v_0\sin(\theta))^2}{2g}
\]

### 4. Calculate time of flight

For a projectile that lands at the same height from which it was launched:

\[
T = \frac{2v_0\sin(\theta)}{g}
\]

### 5. Calculate horizontal range

The horizontal range is the horizontal velocity multiplied by the total flight time.

\[
R = v_x T
\]

Equivalently:

\[
R = \frac{v_0^2\sin(2\theta)}{g}
\]

All displayed results are calculated from the current slider values.

## How the Simulation Works

The application is organized into a few straightforward parts:

1. **Read the controls:** JavaScript reads the selected velocity, angle, and gravity values.
2. **Calculate the motion:** Physics functions calculate velocity components, maximum height, flight time, range, and position.
3. **Prepare the canvas:** The application chooses a drawing scale so the predicted trajectory fits within the canvas.
4. **Animate the projectile:** The animation loop advances simulated time and calculates the projectile's position.
5. **Draw the scene:** Canvas drawing functions render the ground, trajectory, and projectile.
6. **Handle user actions:** Event listeners connect the sliders and buttons to the simulation.

The code separates the physics calculations from the canvas drawing logic, making the main ideas easier to follow and modify.

## Getting Started

### Prerequisites

You only need:

- A modern web browser.
- Git, if you want to clone the repository.
- A code editor (Visual Studio Code is a convenient option).

No Node.js installation or dependency setup is required.

### 1. Clone the repository

```bash
git clone https://github.com/FahdShaikh07/Projectile-Motion-Simulator.git
```

### 2. Open the project folder

```bash
cd Projectile-Motion-Simulator
```

### 3. Run the application

Open `index.html` in your browser.

Alternatively, if you use Visual Studio Code, open the folder and launch `index.html` with the Live Server extension.

The simulator should now be available in your browser.

## Project Structure

```text
Projectile-Motion-Simulator/
│
├── index.html       # Page structure and simulator controls
├── style.css        # Styling and layout
├── script.js        # Physics calculations, animation, and interactions
├── README.md        # Project documentation
│
└── assets/
    ├── projectile-motion-banner.png
    └── simulator-preview.png   # Optional: add your own app screenshot
```

### File responsibilities

| File | Description |
|---|---|
| `index.html` | Contains the simulator heading, canvas, sliders, buttons, results, and physics explanation. |
| `style.css` | Defines the appearance and layout of the application. |
| `script.js` | Contains the physics functions, animation logic, canvas drawing, and event listeners. |
| `assets/` | Stores images used in the project documentation. |

## Using the Simulator

1. Open the application in your browser.
2. Adjust the **Initial Velocity** slider to change the launch speed.
3. Adjust the **Launch Angle** slider to change the direction of launch.
4. Change the **Gravity** slider to experiment with different gravitational environments.
5. Select **Start** to watch the projectile move.
6. Use **Pause** to pause the animation.
7. Select **Reset** to return the simulation to its starting state.
8. Compare the calculated maximum height, time of flight, and horizontal range.

### Experiments to Try

- Keep velocity constant and change the launch angle.
- Compare trajectories at different initial velocities.
- Increase and decrease gravity to see how the flight changes.
- Compare complementary launch angles, such as 30° and 60°, under the same ideal conditions.

For equal launch and landing heights, complementary angles produce the same theoretical range when the initial speed and gravity are unchanged.

## Assumptions and Limitations

This simulator uses a simplified physics model:

- Air resistance is ignored.
- Gravity is treated as constant throughout the flight.
- The projectile is assumed to launch and land at the same vertical level for the standard time-of-flight and range formulas.
- The projectile is represented as a point object; its size and rotation do not affect the calculations.
- The canvas is a visual representation of the calculated motion, not a scale model of a real-world environment.

These assumptions make the equations easier to understand and are appropriate for an introductory demonstration of ideal projectile motion.

## Possible Improvements

Ideas for future versions include:

- Add a speed control for the animation.
- Display horizontal and vertical velocity components during flight.
- Show a live timer and current position.
- Add a comparison mode for multiple trajectories.
- Add an option to export simulation results.
- Improve canvas scaling and touch interactions for smaller screens.
- Add a real screenshot or short GIF demonstration to this README.

## Contributing

Suggestions and improvements are welcome.

1. Fork the repository.
2. Create a new branch for your changes.
3. Make and test your changes.
4. Commit your work with a descriptive commit message.
5. Open a pull request describing the improvement.

For small learning projects, clear and readable code is especially appreciated.

## Author

**Fahd Shaikh**

- GitHub: [@FahdShaikh07](https://github.com/FahdShaikh07)
- Project: [Projectile Motion Simulator](https://github.com/FahdShaikh07/Projectile-Motion-Simulator)

---

<div align="center">

**Built to make physics easier to explore, one trajectory at a time.**

</div>
