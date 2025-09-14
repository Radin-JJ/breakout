import {
	CANVAS_HEIGHT,
	CANVAS_WIDTH,
	context,
	keys,
	sounds,
	stateMachine,
	TILE_SIZE
} from "../globals.js";
import State from "./State.js";
import Ball from "../Ball.js";

/**
 * Represents the state of the game in which we are actively playing;
 * player should control the paddle, with the ball actively bouncing between
 * the bricks, walls, and the paddle. If the ball goes below the paddle, then
 * the player should lose one point of health and be taken either to the Game
 * Over screen if at 0 health or the Serve screen otherwise.
 */
export default class PlayState extends State {
	constructor() {
		super();

		this.baseScore = 10;
	}

	enter(parameters) {
		this.paddle = parameters.paddle;
		this.bricks = parameters.bricks;
		this.health = parameters.health;
		this.score = parameters.score;
		this.ball = parameters.ball;
		this.userInterface = parameters.userInterface;
		this.level = parameters.level;
		// powerups, balls and running score added here
		this.powerUps = parameters.powerUps || [];
		this.balls = [parameters.ball]; 
		this.runningScore = 0;
	}

	checkVictory() {
		/**
		 * The every method executes the provided callback function once for
		 * each element present in the array until it finds the one where callback
		 * returns a falsy value. If such an element is found, the every method
		 * immediately returns false. Otherwise, if callback returns a truthy value
		 * for all elements, every returns true.
		 *
		 * @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every
		 */
		return this.bricks.every(brick => !brick.inPlay);
	}
	// a kinda helper method I use to get the point requirements for sizes 0,1,2,3 respectively
	requiredPointsForNextSize() { 
		const req = [50, 100, 200, Infinity];
		return req[this.paddle.size];
	}
	update(dt) {
		if (this.paused) {
			if (keys.p) {
				keys.p = false;
				this.paused = false;
				sounds.pause.play();
			}
			else {
				return;
			}
		}
		else if (keys.p) {
			keys.p = false;
			this.paused = true;
			sounds.pause.play();
			return;
		}
		for (let i = this.powerUps.length - 1; i >= 0; i--) {
			const powerUp = this.powerUps[i];
			powerUp.update(dt);
			// collected power ups causing us to get 2 more balls
			if (powerUp.didCollide(this.paddle)) {
				const base = this.balls[0] ?? this.ball;
				for (let k = 0; k < 2; k++) {
					if (this.balls.length == 1 || this.balls.length == 2) sounds.powerUp.play(); 
					if (this.balls.length >= 3) {
						break;
					}
					const b = new Ball();
					b.x = base.x;
					b.y = base.y;

					const split = k === 0 ? 1 : -1;
					const baseDx = Math.abs(base.dx) < 10 ? 120 : Math.abs(base.dx);
					b.dx = split * baseDx * 0.9;
					b.dy = base.dy;

					this.balls.push(b);
				}

				this.powerUps.splice(i, 1);
				continue;
			}
			if (powerUp.y > CANVAS_HEIGHT) {
				this.powerUps.splice(i, 1);
			}
		}


		for (const ball of this.balls) {
			if (ball.didCollide(this.paddle)) {
				ball.dy *= -1;
				ball.y = CANVAS_HEIGHT - TILE_SIZE * 2 - TILE_SIZE / 2;
				ball.handlePaddleCollision(this.paddle);
				sounds.paddleHit.play();
			}
		}
		// check every single ball vs every single brick
		for (const ball of this.balls) {
			for (const brick of this.bricks) {
				if (brick.inPlay && ball.didCollide(brick)) {
					const gained = this.baseScore * (brick.tier + 1);
					this.score += gained;
					this.runningScore +=gained;
					this.userInterface.update(this.health, this.score);
					
					const p = brick.hit();
					if (p) this.powerUps.push(p);
					while (this.paddle.size < 3 && this.runningScore >= this.requiredPointsForNextSize()) {
						this.runningScore -= this.requiredPointsForNextSize();
						this.paddle.grow();
						sounds.paddleGrow.play();
					}
					if (this.checkVictory()) {
						sounds.victory.play();
						stateMachine.change('victory', {
						level: this.level,
						paddle: this.paddle,
						health: this.health,
						score: this.score,
						ball: ball, 
						userInterface: this.userInterface,
						});
						return; 
					}

					ball.handleBrickCollision(brick);
				}
			}
		}
		// remove fallen balls
		for (let i = this.balls.length - 1; i >= 0; i--) {
			if (this.balls[i].didFall()) {
				this.balls.splice(i, 1);
			}
		}
		// no balls :( lose health
		if (this.balls.length === 0) {
			this.health--;
			this.paddle.shrink();
			this.runningScore = 0;
			this.userInterface.update(this.health, this.score);
			sounds.hurt.play();

		if (this.health === 0) {
			stateMachine.change('game-over', { score: this.score });
			return;
		} else {
			// fresh single ball for next serve
			const fresh = new Ball();
			stateMachine.change('serve', {
			paddle: this.paddle,
			ball: fresh,
			bricks: this.bricks,
			health: this.health,
			score: this.score,
			userInterface: this.userInterface,
			level: this.level,
			powerUps: [], 
			runningScore: this.runningScore
			});
			return;
		}
		}


		this.paddle.update(dt);
		for (const ball of this.balls) {
			ball.update(dt);
		}
		this.bricks.forEach((brick) => {
			brick.update(dt);
		});
	}

	render() {
		this.userInterface.render();
		this.paddle.render();
		// rendering all the balls
		for (const ball of this.balls) {
			ball.render();
		}
		// rendering any powerups
		this.powerUps.forEach(p => p.render());

		this.bricks.forEach((brick) => {
			brick.render();
		});

		if (this.paused) {
			context.save();
			context.font = "50px Joystix";
			context.fillStyle = "white";
			context.textBaseline = 'middle';
			context.textAlign = 'center';
			context.fillText(`⏸`, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.5);
			context.restore();
		}
	}
}
