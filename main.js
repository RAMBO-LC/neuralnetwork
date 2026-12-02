const mainCanvas = document.getElementById("mainCanva");
// import {Car} from "./car.js"
mainCanvas.width = 200;

const ctx = mainCanvas.getContext("2d");
const road = new Road(mainCanvas.width / 2, mainCanvas.width * 0.9, 3);
const car = new Car(road.getLaneCenter(1), 100, 30, 50);

animate();

function animate() {
    car.update(road.borders);

    mainCanvas.height = window.innerHeight;

    ctx.save();
    // Camera smoothly follows the car along the vertical axis
    ctx.translate(0, -car.y + mainCanvas.height * 0.7);

    road.draw(ctx);
    car.draw(ctx);

    ctx.restore();

    requestAnimationFrame(animate);
}

// function collision_Pop(){
//     if (car.damaged = true){
//         console.log("collision")
//     }
// }