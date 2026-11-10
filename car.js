class Car {
    constructor(x, y, width, height) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.speed = 0;
        this.acceleration = 0.2;
        this.maxSpeed = 5;
        this.friction = 0.05;
        this.angle = 0;

        this.controls = new Controls();
    }

    update() {
        this.#move();
    }

    #move() {
        if (this.controls.forward) {
            this.speed += this.acceleration;
        }
        if (this.controls.reverse) {
            this.speed -= this.acceleration;
        }

        if (this.speed > this.maxSpeed) {
            this.speed = this.maxSpeed;
        }
        if (this.speed < -this.maxSpeed / 2) {
            this.speed = -this.maxSpeed / 2;
        }

        if (this.speed > 0) {
            this.speed -= this.friction;
        }
        if (this.speed < 0) {
            this.speed += this.friction;
        }
        if (Math.abs(this.speed) < this.friction) {
            this.speed = 0;
        }

        if (this.speed !== 0) {
            const flip = this.speed > 0 ? 1 : -1;
            if (this.controls.left) {
                this.angle += 0.03 * flip;
            }
            if (this.controls.right) {
                this.angle -= 0.03 * flip;
            }
        }

        this.x -= Math.sin(this.angle) * this.speed;
        this.y -= Math.cos(this.angle) * this.speed;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(-this.angle);

        const w = this.width;
        const h = this.height;

        // 1. Headlight Glow Beams (subtle light projection ahead)
        const beam = ctx.createLinearGradient(0, -h / 2, 0, -h * 1.5);
        beam.addColorStop(0, "rgba(255, 240, 150, 0.35)");
        beam.addColorStop(1, "rgba(255, 240, 150, 0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(-w * 0.4, -h * 0.48);
        ctx.lineTo(-w * 0.9, -h * 1.5);
        ctx.lineTo(w * 0.9, -h * 1.5);
        ctx.lineTo(w * 0.4, -h * 0.48);
        ctx.closePath();
        ctx.fill();

        // 2. Wheels (4 black tires)
        ctx.fillStyle = "#111111";
        const wheelW = w * 0.16;
        const wheelH = h * 0.22;
        // Front-left & front-right wheels
        ctx.fillRect(-w / 2 - wheelW * 0.25, -h * 0.38, wheelW, wheelH);
        ctx.fillRect(w / 2 - wheelW * 0.75, -h * 0.38, wheelW, wheelH);
        // Rear-left & rear-right wheels
        ctx.fillRect(-w / 2 - wheelW * 0.25, h * 0.16, wheelW, wheelH);
        ctx.fillRect(w / 2 - wheelW * 0.75, h * 0.16, wheelW, wheelH);

        // 3. Main Car Body (Sporty Blue Metallic Gradient)
        const bodyGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
        bodyGrad.addColorStop(0, "#0077b6");
        bodyGrad.addColorStop(0.5, "#0096c7");
        bodyGrad.addColorStop(1, "#0077b6");
        ctx.fillStyle = bodyGrad;

        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(-w / 2, -h / 2, w, h, [w * 0.3, w * 0.3, w * 0.15, w * 0.15]);
        } else {
            ctx.rect(-w / 2, -h / 2, w, h);
        }
        ctx.fill();

        // 4. Side Mirrors
        ctx.fillStyle = "#023e8a";
        ctx.fillRect(-w / 2 - w * 0.1, -h * 0.22, w * 0.1, h * 0.07);
        ctx.fillRect(w / 2, -h * 0.22, w * 0.1, h * 0.07);

        // 5. Cabin / Roof (Darker tone)
        ctx.fillStyle = "#03045e";
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(-w * 0.38, -h * 0.26, w * 0.76, h * 0.52, w * 0.15);
        } else {
            ctx.rect(-w * 0.38, -h * 0.26, w * 0.76, h * 0.52);
        }
        ctx.fill();

        // 6. Front Windshield (Glass tint)
        ctx.fillStyle = "#caf0f8";
        ctx.beginPath();
        ctx.moveTo(-w * 0.34, -h * 0.22);
        ctx.lineTo(w * 0.34, -h * 0.22);
        ctx.lineTo(w * 0.28, -h * 0.07);
        ctx.lineTo(-w * 0.28, -h * 0.07);
        ctx.closePath();
        ctx.fill();

        // 7. Rear Windshield
        ctx.fillStyle = "#90e0ef";
        ctx.beginPath();
        ctx.moveTo(-w * 0.28, h * 0.13);
        ctx.lineTo(w * 0.28, h * 0.13);
        ctx.lineTo(w * 0.32, h * 0.22);
        ctx.lineTo(-w * 0.32, h * 0.22);
        ctx.closePath();
        ctx.fill();

        // 8. Headlights (Bright Yellow-White)
        ctx.fillStyle = "#fff3b0";
        ctx.beginPath();
        ctx.ellipse(-w * 0.32, -h * 0.46, w * 0.1, h * 0.035, 0, 0, Math.PI * 2);
        ctx.ellipse(w * 0.32, -h * 0.46, w * 0.1, h * 0.035, 0, 0, Math.PI * 2);
        ctx.fill();

        // 9. Rear Tail Lights (Bright Red)
        ctx.fillStyle = "#e63946";
        ctx.fillRect(-w * 0.42, h * 0.46, w * 0.22, h * 0.04);
        ctx.fillRect(w * 0.2, h * 0.46, w * 0.22, h * 0.04);

        // 10. Rear Spoiler
        ctx.fillStyle = "#023e8a";
        ctx.fillRect(-w * 0.44, h * 0.43, w * 0.88, h * 0.04);

        ctx.restore();
    }
}
