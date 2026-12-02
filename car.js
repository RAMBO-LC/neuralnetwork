class Car {
    constructor(x, y, width, height, maxSpeed = 3, controls = new Controls()) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;

        this.speed = 0;
        this.acceleration = 0.2;
        this.maxSpeed = maxSpeed;
        this.friction = 0.05;
        this.angle = 0;
        this.damaged = false;

        this.sensor = new Sensor(this);
        this.controls = controls;
        this.polygon = this.#createPolygon();
    }

    update(roadBorders = []) {
        if (!this.damaged) {
            this.#move();
            this.polygon = this.#createPolygon();
            this.damaged = this.#assessDamage(roadBorders);
        }
        if (this.sensor) {
            this.sensor.update(roadBorders);
        }
    }

    #assessDamage(roadBorders) {
        for (let i = 0; i < roadBorders.length; i++) {
            if (polysIntersect(this.polygon, roadBorders[i])) {
                return true;
            }
        }
        return false;
    }

    #createPolygon() {
        const points = [];
        const rad = Math.hypot(this.width, this.height) / 2;
        const alpha = Math.atan2(this.width, this.height);

        points.push({
            x: this.x - Math.sin(this.angle - alpha) * rad,
            y: this.y - Math.cos(this.angle - alpha) * rad
        });
        points.push({
            x: this.x - Math.sin(this.angle + alpha) * rad,
            y: this.y - Math.cos(this.angle + alpha) * rad
        });
        points.push({
            x: this.x - Math.sin(Math.PI + this.angle - alpha) * rad,
            y: this.y - Math.cos(Math.PI + this.angle - alpha) * rad
        });
        points.push({
            x: this.x - Math.sin(Math.PI + this.angle + alpha) * rad,
            y: this.y - Math.cos(Math.PI + this.angle + alpha) * rad
        });
        return points;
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
        if (this.sensor) {
            this.sensor.draw(ctx);
        }

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(-this.angle);

        const w = this.width;
        const h = this.height;

        // 1. Headlight Glow Beams
        if (!this.damaged) {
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
        }

        // 2. Wheels
        ctx.fillStyle = "#111111";
        const wheelW = w * 0.16;
        const wheelH = h * 0.22;
        ctx.fillRect(-w / 2 - wheelW * 0.25, -h * 0.38, wheelW, wheelH);
        ctx.fillRect(w / 2 - wheelW * 0.75, -h * 0.38, wheelW, wheelH);
        ctx.fillRect(-w / 2 - wheelW * 0.25, h * 0.16, wheelW, wheelH);
        ctx.fillRect(w / 2 - wheelW * 0.75, h * 0.16, wheelW, wheelH);

        // 3. Main Car Body
        let bodyGrad;
        if (this.damaged) {
            bodyGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
            bodyGrad.addColorStop(0, "#4a4e69");
            bodyGrad.addColorStop(0.5, "#6c757d");
            bodyGrad.addColorStop(1, "#4a4e69");
        } else {
            bodyGrad = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
            bodyGrad.addColorStop(0, "#0077b6");
            bodyGrad.addColorStop(0.5, "#0096c7");
            bodyGrad.addColorStop(1, "#0077b6");
        }
        ctx.fillStyle = bodyGrad;

        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
            try {
                ctx.roundRect(-w / 2, -h / 2, w, h, 6);
            } catch (e) {
                ctx.rect(-w / 2, -h / 2, w, h);
            }
        } else {
            ctx.rect(-w / 2, -h / 2, w, h);
        }
        ctx.fill();

        // 4. Side Mirrors
        ctx.fillStyle = this.damaged ? "#343a40" : "#023e8a";
        ctx.fillRect(-w / 2 - w * 0.1, -h * 0.22, w * 0.1, h * 0.07);
        ctx.fillRect(w / 2, -h * 0.22, w * 0.1, h * 0.07);

        // 5. Cabin / Roof
        ctx.fillStyle = this.damaged ? "#212529" : "#03045e";
        ctx.beginPath();
        if (typeof ctx.roundRect === "function") {
            try {
                ctx.roundRect(-w * 0.38, -h * 0.26, w * 0.76, h * 0.52, 4);
            } catch (e) {
                ctx.rect(-w * 0.38, -h * 0.26, w * 0.76, h * 0.52);
            }
        } else {
            ctx.rect(-w * 0.38, -h * 0.26, w * 0.76, h * 0.52);
        }
        ctx.fill();

        // 6. Front Windshield
        ctx.fillStyle = this.damaged ? "#adb5bd" : "#caf0f8";
        ctx.beginPath();
        ctx.moveTo(-w * 0.34, -h * 0.22);
        ctx.lineTo(w * 0.34, -h * 0.22);
        ctx.lineTo(w * 0.28, -h * 0.07);
        ctx.lineTo(-w * 0.28, -h * 0.07);
        ctx.closePath();
        ctx.fill();

        // 7. Rear Windshield
        ctx.fillStyle = this.damaged ? "#868e96" : "#90e0ef";
        ctx.beginPath();
        ctx.moveTo(-w * 0.28, h * 0.13);
        ctx.lineTo(w * 0.28, h * 0.13);
        ctx.lineTo(w * 0.32, h * 0.22);
        ctx.lineTo(-w * 0.32, h * 0.22);
        ctx.closePath();
        ctx.fill();

        // 8. Headlights
        ctx.fillStyle = this.damaged ? "#6c757d" : "#fff3b0";
        ctx.beginPath();
        ctx.ellipse(-w * 0.32, -h * 0.46, w * 0.1, h * 0.035, 0, 0, Math.PI * 2);
        ctx.ellipse(w * 0.32, -h * 0.46, w * 0.1, h * 0.035, 0, 0, Math.PI * 2);
        ctx.fill();

        // 9. Rear Tail Lights
        ctx.fillStyle = this.damaged ? "#495057" : "#e63946";
        ctx.fillRect(-w * 0.42, h * 0.46, w * 0.22, h * 0.04);
        ctx.fillRect(w * 0.2, h * 0.46, w * 0.22, h * 0.04);

        // 10. Rear Spoiler
        ctx.fillStyle = this.damaged ? "#343a40" : "#023e8a";
        ctx.fillRect(-w * 0.44, h * 0.43, w * 0.88, h * 0.04);

        ctx.restore();
    }
}
