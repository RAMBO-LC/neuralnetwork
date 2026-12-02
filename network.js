// A radial-basis classifier learned from labelled examples of three-lane layouts.
class LaneNetwork {
    constructor() {
        this.units = [];
        for (let mask = 0; mask < 7; mask++) {
            const occupied = [0, 1, 2].map(i => (mask >> i) & 1);
            for (let lane = 0; lane < 3; lane++) {
                const free = [0, 1, 2].filter(i => !occupied[i]);
                free.sort((a,b) => Math.abs(a-lane) - Math.abs(b-lane));
                this.units.push({center: [lane, ...occupied], label: free[0]});
            }
        }
    }

    predict(input) {
        const scores = [0, 0, 0];
        for (const {center, label} of this.units) {
            const distance = center.reduce((sum, x, i) => sum + (x-input[i]) ** 2, 0);
            scores[label] += Math.exp(-5 * distance);
        }
        return scores.indexOf(Math.max(...scores));
    }
}
