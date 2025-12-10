import {
    Sitting,
    Running,
    Jumping,
    Falling,
    Rolling,
    Diving,
    HIT
} from "./playerStates.js";
import {
    CollisionAnimation
} from "./collisionAnimation.js";

export class Player {
    constructor(game) {
        this.game = game;
        this.width = 100;
        this.height = 91.3;
        this.x = 0;
        this.y = this.game.height - this.height - this.game.groundMargin;
        this.vy = 0;
        this.weight = 1;
        this.image = document.getElementById('player');
        this.frameY = 0;
        this.frameX = 0;
        this.maxFrame = 0;
        this.fps = 20;
        this.frameInterval = 1000 / this.fps;
        this.frameTimer = 0;
        this.speed = 0;
        this.maxSpeed = 5;
        this.states = [
            new Sitting(this.game),
            new Running(this.game),
            new Jumping(this.game),
            new Falling(this.game),
            new Rolling(this.game),
            new Diving(this.game),
            new HIT(this.game),
        ];
        this.currentState = this.states[0];
    }

    update(input, deltaTime) {
        this.checkCollision();
        this.currentState.handleInput(input);

        // horizontal
        this.x += this.speed;
        if (input.includes('ArrowRight') && this.currentState !== this.states[6]) this.speed = this.maxSpeed;
        else if (input.includes('ArrowLeft') && this.currentState !== this.states[6]) this.speed = -this.maxSpeed;
        else this.speed = 0;
        if (this.x < 0) this.x = 0;
        if (this.x > this.game.width - this.width) this.x = this.game.width - this.width;

        // vertical
        this.y += this.vy;
        if (!this.onGround()) this.vy += this.weight;
        else this.vy = 0;
        if (this.y > this.game.height - this.height - this.game.groundMargin) {
            this.y = this.game.height - this.height - this.game.groundMargin;
        }

        // animação
        if (this.frameTimer > this.frameInterval) {
            this.frameTimer = 0;
            if (this.frameX < this.maxFrame) this.frameX++;
            else this.frameX = 0;
        } else {
            this.frameTimer += deltaTime;
        }
    }

    draw(context) {
    if (this.game.debug) context.strokeRect(this.x, this.y, this.width, this.height);

    // guarda o filtro atual (caso outro lugar use)
    const prevFilter = context.filter || 'none';

    // escolhe o filtro conforme a skin
    let filter = 'none';
    switch (this.game.skin) {
        case 'Azul':
            filter = 'hue-rotate(200deg) saturate(2) brightness(1.2)';
            break;
        case 'Vermelho':
            filter = 'hue-rotate(-40deg) saturate(2) brightness(1.2)';
            break;
        case 'Padrão':
        default:
            filter = 'none';
            break;
    }

    // aplica o filtro só no player
    context.filter = filter;

    context.drawImage(
        this.image,
        this.frameX * this.width, this.frameY * this.height, this.width, this.height,
        this.x, this.y, this.width, this.height
    );

    // volta o filtro ao normal pro resto do desenho
    context.filter = prevFilter;
}


    onGround() {
        return this.y >= this.game.height - this.height - this.game.groundMargin;
    }

    setState(state, speed) {
        this.currentState = this.states[state];
        this.game.speed = this.game.maxSpeed * speed;
        this.currentState.enter();
    }

    checkCollision() {
        this.game.enemies.forEach(enemy => {
            const hit = (
                enemy.x < this.x + this.width &&
                enemy.x + enemy.width > this.x &&
                enemy.y < this.y + this.height &&
                enemy.y + enemy.height > this.y
            );
            if (hit) {
                enemy.markedForDeletion = true;
                this.game.collisions.push(new CollisionAnimation(this.game, enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.5));
                if (this.game.audio && this.game.audio.playBoom) this.game.audio.playBoom();
                if (this.currentState === this.states[4] || this.currentState === this.states[5]) {
                    this.game.score++;
                } else {
                    this.setState(6, 0);
                    this.game.lives--;
                    if (this.game.lives <= 0) this.game.gameOver = true;
                }
            }
        });
    }
}