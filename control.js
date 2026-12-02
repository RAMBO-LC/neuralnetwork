class Controls {
    constructor() {
        const mapping = {ArrowUp:"forward", w:"forward", ArrowDown:"reverse", s:"reverse",
            ArrowLeft:"left", a:"left", ArrowRight:"right", d:"right"};
        const pressed = new Set();
        const sync = () => {
            for (const action of Object.values(mapping)) this[action] = false;
            for (const key of pressed) this[mapping[key]] = true;
        };
        for (const event of ["keydown","keyup"]) {
            window.addEventListener(event, e => {
                if (!mapping[e.key] || e.target.tagName === "SELECT") return;
                e.preventDefault();
                if (event === "keydown") pressed.add(e.key);
                else pressed.delete(e.key);
                sync();
            });
        }
        window.addEventListener("blur", () => { pressed.clear(); sync(); });
    }
}
