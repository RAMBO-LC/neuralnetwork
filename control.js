class Controls{
    constructor(){
        this.forward = false
        this.right = false
        this.left = false
        this.reverse = false

        this.#addKeyboardListners()
    }
    #addKeyboardListners(){
        document.addEventListener('keydown', (event) => {
            switch(event.key){
                case 'ArrowUp':
                    this.forward = true
                    break
                case 'w':
                    this.forward = true
                    break
                case 'ArrowRight':
                    this.right = true
                    break
                case 'd':
                    this.right = true
                    break
                case 'ArrowLeft':
                    this.left = true
                    break
                case 'a':
                    this.left = true
                    break
                case 'ArrowDown':
                    this.reverse = true
                    break
                case 's':
                    this.reverse = true
                    break
            }
            console.table(this)
        })
        document.addEventListener('keyup', (event) => {
            switch(event.key){
                case 'ArrowUp':
                    this.forward = false
                    break
                case 'w':
                    this.forward = false
                    break
                    
                case 'ArrowRight':
                    this.right = false
                    break
                case 'd':
                    this.right = false
                    break
                case 'ArrowLeft':
                    this.left = false
                    break
                case 'a':
                    this.left = false
                    break
                case 'ArrowDown':
                    this.reverse = false
                    break
                case 's':
                    this.reverse = false
                    break
            }
            console.table(this)

        })
    }

}