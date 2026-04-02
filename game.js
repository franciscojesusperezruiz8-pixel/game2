const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#0b0f1a",
    physics: {
        default: 'arcade',
        arcade: { debug: false }
    },
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let player, enemies, bullets;
let cursors;
let hp = 100;
let lastShot = 0;
let gameOver = false;

let hpText, gameOverText, restartText;

function preload() {
    // personaje tipo mario (sprite más bonito)
    this.load.image('player', 'https://labs.phaser.io/assets/sprites/mario.png');
    this.load.image('enemy', 'https://labs.phaser.io/assets/sprites/ufo.png');
    this.load.image('bullet', 'https://labs.phaser.io/assets/sprites/bullets/bullet7.png');
}

function create() {

    gameOver = false;
    hp = 100;

    player = this.physics.add.sprite(config.width/2, config.height/2, 'player');
    player.setScale(1.5);
    player.setCollideWorldBounds(true);

    cursors = this.input.keyboard.createCursorKeys();

    bullets = this.physics.add.group();
    enemies = this.physics.add.group();

    hpText = this.add.text(20, 20, 'HP: 100', { font: '18px Arial', fill: '#fff' });

    gameOverText = this.add.text(config.width/2, config.height/2 - 40, '', {
        font: '40px Arial',
        fill: '#ff0000'
    }).setOrigin(0.5);

    restartText = this.add.text(config.width/2, config.height/2 + 20, '', {
        font: '20px Arial',
        fill: '#ffffff'
    }).setOrigin(0.5).setInteractive();

    restartText.on('pointerdown', () => {
        this.scene.restart();
    });

    // enemigos iniciales
    for (let i = 0; i < 4; i++) spawnEnemy(this);

    this.physics.add.overlap(bullets, enemies, hitEnemy, null, this);
    this.physics.add.overlap(player, enemies, hitPlayer, null, this);
}

function update(time) {

    if (gameOver) return;

    player.setVelocity(0);

    // PC
    if (cursors.left.isDown) player.setVelocityX(-220);
    if (cursors.right.isDown) player.setVelocityX(220);
    if (cursors.up.isDown) player.setVelocityY(-220);
    if (cursors.down.isDown) player.setVelocityY(220);

    // móvil
    let pointer = this.input.activePointer;
    if (pointer.isDown) {
        let angle = Phaser.Math.Angle.Between(player.x, player.y, pointer.worldX, pointer.worldY);
        player.setVelocity(Math.cos(angle)*200, Math.sin(angle)*200);
    }

    // rotación hacia el cursor 🔥
    let pointerAngle = Phaser.Math.Angle.Between(player.x, player.y, pointer.worldX, pointer.worldY);
    player.setRotation(pointerAngle);

    // disparo
    if (pointer.isDown && time > lastShot) {
        shoot(this);
        lastShot = time + 300;
    }

    // IA enemigos
    enemies.children.iterate(enemy => {
        if (!enemy) return;

        let angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, player.x, player.y);

        enemy.setVelocity(
            Math.cos(angle) * enemy.speed,
            Math.sin(angle) * enemy.speed
        );
    });
}

function shoot(scene) {

    let pointer = scene.input.activePointer;

    let bullet = bullets.create(player.x, player.y, 'bullet');

    let angle = Phaser.Math.Angle.Between(player.x, player.y, pointer.worldX, pointer.worldY);

    bullet.setVelocity(Math.cos(angle)*500, Math.sin(angle)*500);
}

function spawnEnemy(scene) {

    let x, y;

    do {
        x = Phaser.Math.Between(0, config.width);
        y = Phaser.Math.Between(0, config.height);
    } while (Phaser.Math.Distance.Between(x,y,player.x,player.y) < 200);

    let enemy = enemies.create(x, y, 'enemy');

    enemy.speed = Phaser.Math.Between(50, 90);
}

function hitEnemy(bullet, enemy) {
    bullet.destroy();
    enemy.destroy();
    spawnEnemy(this);
}

function hitPlayer(player) {

    if (gameOver) return;

    hp -= 10;
    hpText.setText('HP: ' + hp);

    player.setTint(0xff0000);
    setTimeout(()=> player.clearTint(), 100);

    if (hp <= 0) {
        endGame.call(this);
    }
}

function endGame() {

    gameOver = true;

    player.setVelocity(0);

    gameOverText.setText("GAME OVER");
    restartText.setText("Toca para reiniciar");
}
