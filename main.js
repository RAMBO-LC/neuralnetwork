const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const road = new Road(150, 264);
const lanes = [0, 1, 2];
const brain = new LaneNetwork();
const keyboard = new Controls();
const mode = document.querySelector("select");
const statusLine = document.querySelector("#status");
const finish = -3600;
const obstacles = [];
// One row at a time is inside the planner's look-ahead window.
[[1], [0,1], [2], [1,2], [0], [0,2], [1], [0,1]].forEach((row,i) => {
    for (const lane of row) {
        const x = road.getLaneCenter(lane), y = -220 - i*435;
        const polygon = [{x:x-16,y:y-28},{x:x+16,y:y-28},{x:x+16,y:y+28},{x:x-16,y:y+28}];
        obstacles.push({lane,x,y,polygon});
    }
});
const edges = [...road.borders];
for (const {polygon} of obstacles) {
    polygon.forEach((point,i) => edges.push([point, polygon[(i+1)%4]]));
}
let car, target, state, paused;
function reset() {
    target = 1;
    car = new Car(road.getLaneCenter(1), 100, 30, 50, 3, mode.value === "auto" ? {} : keyboard);
    paused = false;
    state = "Driving";
    document.querySelector("#pause").textContent = "Pause";
}
function tick() {
    if (state !== "Driving" || paused) return;
    if (mode.value === "auto") {
        const nearby = obstacles.filter(o => car.y-o.y < 280 && car.y-o.y > -60);
        const blocked = lanes.map(i => Number(nearby.some(o => o.lane === i)));
        target = brain.predict([target,...blocked]);
        const offset = road.getLaneCenter(target)-car.x;
        const desired = -Math.max(-0.65,Math.min(0.65,offset/65));
        car.controls.forward = true;
        car.controls.left = car.angle < desired-0.016;
        car.controls.right = car.angle > desired+0.016;
    }
    car.update(edges);
    if (car.damaged) state = "Collision";
    else if (car.y <= finish) state = "Finished";
}
function render() {
    ctx.fillStyle = "#292c34";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.translate(0, canvas.height*0.76-car.y);
    road.draw(ctx);
    ctx.fillStyle = "#8cdfbc";
    ctx.fillRect(road.left,finish,road.width,8);
    for (const o of obstacles) {
        ctx.fillStyle = "#fa9868";
        ctx.fillRect(o.x-16,o.y-28,32,56);
        ctx.fillStyle = "#48352e";
        ctx.fillRect(o.x-12,o.y-14,24,12);
    }
    car.draw(ctx);
    ctx.restore();
    statusLine.textContent = (paused ? "Paused" : state) + " · " +
        Math.max(0,Math.min(100,Math.floor((100-car.y)/3700*100))) + "% of course";
}
let previous = 0, remainder = 0;
function frame(time) {
    remainder += Math.min(time-previous,100);
    previous = time;
    while (remainder >= 1000/60) { tick(); remainder -= 1000/60; }
    render();
    requestAnimationFrame(frame);
}
mode.onchange = reset;
document.querySelector("#restart").onclick = reset;
document.querySelector("#pause").onclick = e => {
    if (state !== "Driving") return;
    paused = !paused;
    e.target.textContent = paused ? "Resume" : "Pause";
};
reset();
requestAnimationFrame(frame);
