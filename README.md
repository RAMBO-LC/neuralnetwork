# Lane Lab

A browser driving game built from a hand-drawn car, a three-lane road and five simulated range sensors. Switch between a neural lane selector and the keyboard to try the same eight traffic formations.

**[Drive the course](https://rambo-lc.github.io/neuralnetwork/) · [Original playable checkpoint](https://github.com/RAMBO-LC/neuralnetwork/tree/c68106c)**
 
## Play

Autopilot starts immediately. Choose **Manual** to restart at the starting line. Accelerate with W or ↑, reverse with S or ↓, and steer with A/D or ←/→. Crossing the green line completes the course. Touching traffic or a road edge ends the run. Pause freezes the physics; Restart resets the course in the current mode. Manual driving requires a keyboard.

To run locally, open `index.html` or run `python3 -m http.server 8000` in this directory and visit localhost:8000. The simulation uses vanilla JavaScript and Canvas without model downloads or API keys.

## How the game came together

| Stage | What changed | What to look for |
| --- | --- | --- |
| 1 · Road and vehicle | The original project drew the car, moved it with keyboard controls and followed it with a camera. | Rotate while reversing. The steering direction changes with the sign of the speed. |
| 2 · Geometry and sensors | The original polygon and ray intersection routines became the basis for detecting parked traffic. The completed renderer strokes each ray up to its nearest hit. | Approach a blocker and watch the yellow portion shorten. |
| 3 · Autonomous control | A radial-basis network selects an open lane. A steering controller turns toward its centre. | On a two-blocker row, the car moves laterally before straightening out. |
| 4 · Playable course | Eight repeatable formations, a finish line, manual takeover by restart, pause and progress feedback make the two driving modes comparable. | Drive straight from the start to reproduce the first collision, then compare autopilot. |

## How each component works

| File | Responsibility |
| --- | --- |
| `road.js` | Computes lane centres and road-border segments; draws dashed dividers and solid edges. |
| `utils.js` | Interpolates points and calculates segment intersections. The intersection offset indicates how far along a ray the hit occurred. |
| `sensor.js` | Fans five rays across a 90-degree field, finds the nearest obstacle edge per ray, and draws clear and occluded ranges. |
| `control.js` | Maps held keys to forward, reverse, left and right. Clears held keys when the window loses focus. |
| `car.js` | Applies acceleration, friction and steering; recomputes a rotated collision polygon; stops on impact; draws the vehicle. |
| `network.js` | Builds one radial-basis unit per example. Each unit casts a distance-weighted vote for its labelled output lane. |
| `main.js` | Generates the course, computes occupancy, runs the controller at 60 physics steps per second, follows the car with a camera and tracks finish/collision state. |
| `index.html`, `style.css` | Load components in dependency order and lay out the canvas, driver selector, progress and controls. |

## What the network knows

The four inputs are the previous target lane and three binary occupancy flags. Occupancy comes from the simulated obstacle positions in a look-ahead window. The five visible rays are a separate sensor demonstration. The course always leaves a lane open.

Each of the seven valid occupancy patterns has three possible previous lanes, giving **21 example centres**. Their labels choose the nearest free lane, favouring the lower index on ties. For each input, a centre votes with weight `exp(-5 × squared_distance)`. The lane with the largest total wins. A separate controller turns the lane offset into a desired heading and presses left or right until the car aligns. The labels are constructed directly; there is no gradient-descent training or real-world perception model.

## Lessons and further reading

- **Perception and control solve different problems.** Correctly picking an open lane still leaves the problem of reaching it smoothly. Compare the score calculation in the network with the heading correction in the controller. [Radial basis function kernel](https://scikit-learn.org/stable/modules/metrics.html#rbf-kernel)
- **Use one world coordinate system.** Collision geometry stays in world coordinates while canvas transforms move the view and rotate the artwork. [MDN Canvas transformations](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Transformations)
- **Separate physics from display refresh.** The accumulator advances in fixed steps, while the browser draws when a frame is available. Long delays are capped to avoid an unbounded backlog. [Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/)
