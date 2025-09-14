import Ball from "./Ball.js";
import SpriteManager from "./SpriteManager.js";
export default class BallPowerUp{
    /**
     * Constructor for BallPowerUp.
     * @param {number} x - The x position of the BallPowerUp.
     * @param {number} y - The y position of the BallPowerUp.
     */
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.sprite = SpriteManager.generateBallPowerUpSprite();
        this.dy = 100;
    }
    /**
     * Updates the y position of the BallPowerUp based on its dy velocity.
     * @param {number} dt - The time passed since the last update.
     */
    update(dt) {
        this.y += this.dy * dt;
    }
    /**
     * Checks if the BallPowerUp has collided with the given paddle.
     * @param {Paddle} paddle - The paddle to check for collision.
     * @returns {boolean} Whether the BallPowerUp has collided with the paddle or not.
     */
    didCollide(paddle) {
        if (this.x + this.width >= paddle.x
            && this.x <= paddle.x + paddle.width
            && this.y + this.height >= paddle.y
            && this.y <= paddle.y + paddle.height) {
                return true;
            }
		return false;
	}
    /**
     * Renders the BallPowerUp at the current position (x, y) on the canvas.
     */
    render() {
        this.sprite.render(this.x, this.y);
    }
}