import Ball from "./Ball.js";
import SpriteManager from "./SpriteManager.js";
export default class BallPowerUp{

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.sprite = SpriteManager.generateBallPowerUpSprite();
        this.dy = 100;
    }
    update(dt) {
        this.y += this.dy * dt;
    }
    didCollide(paddle) {
        if (this.x + this.width >= paddle.x
            && this.x <= paddle.x + paddle.width
            && this.y + this.height >= paddle.y
            && this.y <= paddle.y + paddle.height) {
                return true;
            }
		return false;
	}
    render() {
        this.sprite.render(this.x, this.y);
    }
}