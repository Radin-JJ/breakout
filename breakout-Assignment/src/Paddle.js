import {
	CANVAS_HEIGHT,
	CANVAS_WIDTH,
	keys,
	TILE_SIZE
} from "./globals.js";
import SpriteManager from "./SpriteManager.js";

/**
 * Represents a paddle that can move left and right. Used in the main
 * program to deflect the ball toward the bricks; if the ball passes
 * the paddle, the player loses one heart. The Paddle can have a skin,
 * which the player gets to choose upon starting the game.
 */
export default class Paddle {
	constructor() {
		// X is placed in the middle.
		this.x = CANVAS_WIDTH / 2 - TILE_SIZE * 2;

		// Y is placed a little above the bottom edge of the screen.
		this.y = CANVAS_HEIGHT - TILE_SIZE * 2;

		// Start us off with no velocity.
		this.dx = 0;

		// Starting dimensions.
		this.height = TILE_SIZE;

		// The skin only has the effect of changing our color.
		this.skin = 0;

		/**
		 * The variant is which of the four paddle sizes we currently are;
		 * 1 is the starting size, as the smallest is too tough to start with.
		 */
		this.size = 1;
		

		// There are 4 blue paddles, 4 green paddles, etc.
		this.numberOfPaddlesPerColour = 4;

		this.paddleSpeed = 500;

		this.sprites = SpriteManager.generatePaddleSprites();
		this.applySizeDimensions();
	}
	/**
	 * Apply the current size dimensions to the paddle's width and x position.
	 *
	 * This function is used in the constructor and whenever the size of the paddle needs to be updated.
	 */
	applySizeDimensions() {
		const widths = [2, 4, 6, 8].map(n => n * TILE_SIZE);
		this.width = widths[this.size];

		this.x = Math.min(Math.max(0, this.x), CANVAS_WIDTH - this.width);
	}
	/**
	 * Increase the size of the paddle by one unit.
	 */
	grow() {
    	this.setSize(this.size + 1);
  	}


	/**
	 * Decrease the size of the paddle by one unit.
	 */
	shrink() {
		this.setSize(this.size - 1);
	}
	/**
	 * Set the size of the paddle to a new value.
	 *
	 * @param {number} newSize - The new size of the paddle.
	 *
	 * The size of the paddle is clamped to be between 0 and 3 to prevent
	 * the paddle from becoming too small or too large.
	 */
	setSize(newSize) {
		const clamped = Math.max(0, Math.min(3, newSize));
		if (clamped !== this.size) {
			this.size = clamped;
			this.applySizeDimensions();
		}
	}
	/**
	 * Moves the paddle left or right based on 'A'/'D' key input, scaled by dt.
	 * Ensures the paddle stays within the screen boundaries.
	 */
	update(dt) {
		if (keys.a) {
			this.dx = -this.paddleSpeed;
		}
		else if (keys.d) {
			this.dx = this.paddleSpeed;
		}
		else {
			this.dx = 0
		}

		if (this.dx < 0) {
			/**
			 * Math.max ensures that we're the greater of 0 or the player's
			 * current calculated Y position when pressing up so that we don't
			 * go into the negatives; the movement calculation is simply our
			 * previously-defined paddle speed scaled by dt.
			 */
			this.x = Math.max(0, this.x + this.dx * dt)
		}
		else {
			/**
			 * Math.min ensures we don't go any farther than the bottom of the
			 * screen minus the paddle's height (or else it will go partially
			 * below, since position is based on its top left corner).
			 */
			this.x = Math.min(CANVAS_WIDTH - this.width, this.x + this.dx * dt)
		}
	}

	/**
	 * Draws the paddle at its current position, using the sprite determined by
	 * getSpriteIndex().
	 */
	render() {
		this.sprites[this.getSpriteIndex()].render(this.x, this.y);
	}

	/**
	 * @returns The index (0 to 15) of the sprite to render based on the paddle's size and skin.
	 */
	getSpriteIndex() {
		return this.size + this.numberOfPaddlesPerColour * this.skin;
	}
}
