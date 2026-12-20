
var canvas = document.getElementById("myCanvas");
var context = canvas.getContext("2d");

var gameState = "menu";

var keys = {};

var mouseX = 0;
var mouseY = 0;
var shooting = false;

var player;
var bullets = [];
var enemies = [];
var rocks = [];

var heat = 0;
var score = 0;
var gameTime = 0;
var spawnTimer = 0;

var lastTime = 0;

// Player spaceship
function Player() {
    this.x = 400;
    this.y = 300;
    this.width = 35;
    this.height = 35;

    this.xSpeed = 0;
    this.ySpeed = 0;

    this.acceleration = 0.3;
    this.friction = 0.98;
}

// Enemy
function Enemy(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 15;
    this.speed = 1.2;
}

// Bullet
function Bullet(x, y, angle) {
    this.x = x;
    this.y = y;

    this.xSpeed = Math.cos(angle) * 7;
    this.ySpeed = Math.sin(angle) * 7;
}

// Start game
function startGame() {
    player = new Player();

    bullets = [];
    enemies = [];

    rocks = [
        {x: 150, y: 150, radius: 30},
        {x: 650, y: 200, radius: 35},
        {x: 300, y: 450, radius: 25},
        {x: 600, y: 450, radius: 30}
    ];

    heat = 0;
    score = 0;
    gameTime = 0;
    spawnTimer = 0;

    gameState = "game";
}

// Draw button
function drawButton(x, y, width, height, text) {
    context.fillStyle = "#183b70";
    context.fillRect(x, y, width, height);

    context.strokeStyle = "white";
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);

    context.fillStyle = "white";
    context.font = "22px Arial";
    context.textAlign = "center";
    context.fillText(text, x + width / 2, y + 35);
}

// Main menu
function drawMenu() {
    context.fillStyle = "#080d20";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "white";
    context.textAlign = "center";
    context.font = "65px Arial";
    context.fillText("ROAMERS", 400, 180);

    context.font = "22px Arial";
    context.fillText("A SPACE SURVIVAL GAME", 400, 225);

    context.font = "18px Arial";
    context.fillText("Created by Ry Seese", 400, 275);

    drawButton(300, 330, 200, 55, "START");
    drawButton(300, 410, 200, 55, "INSTRUCTIONS");
}

// Instructions
function drawInstructions() {
    context.fillStyle = "#080d20";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "white";
    context.textAlign = "center";
    context.font = "40px Arial";
    context.fillText("INSTRUCTIONS", 400, 100);

    context.font = "20px Arial";

    context.fillText("WASD or Arrow Keys - Move", 400, 190);
    context.fillText("Mouse - Aim", 400, 240);
    context.fillText("Hold Left Mouse Button - Shoot", 400, 290);
    context.fillText("Avoid enemies and rocks", 400, 340);
    context.fillText("Do not let your cooling meter overheat", 400, 390);
    context.fillText("Survive as long as possible!", 400, 440);

    drawButton(300, 490, 200, 55, "BACK");
}

// Spawn enemy
function spawnEnemy() {
    var side = Math.floor(Math.random() * 4);

    var x = 0;
    var y = 0;

    if (side == 0) {
        x = Math.random() * canvas.width;
        y = 0;
    }
    else if (side == 1) {
        x = canvas.width;
        y = Math.random() * canvas.height;
    }
    else if (side == 2) {
        x = Math.random() * canvas.width;
        y = canvas.height;
    }
    else {
        x = 0;
        y = Math.random() * canvas.height;
    }

    enemies.push(new Enemy(x, y));
}

// Update player
function updatePlayer() {

    if (keys["ArrowUp"] || keys["w"]) {
        player.ySpeed -= player.acceleration;
    }

    if (keys["ArrowDown"] || keys["s"]) {
        player.ySpeed += player.acceleration;
    }

    if (keys["ArrowLeft"] || keys["a"]) {
        player.xSpeed -= player.acceleration;
    }

    if (keys["ArrowRight"] || keys["d"]) {
        player.xSpeed += player.acceleration;
    }

    player.xSpeed *= player.friction;
    player.ySpeed *= player.friction;

    player.x += player.xSpeed;
    player.y += player.ySpeed;

    // Keep player inside canvas
    if (player.x < 20) {
        player.x = 20;
    }

    if (player.x > canvas.width - 20) {
        player.x = canvas.width - 20;
    }

    if (player.y < 20) {
        player.y = 20;
    }

    if (player.y > canvas.height - 20) {
        player.y = canvas.height - 20;
    }
}

// Shoot bullets
function shoot() {

    if (shooting && heat < 100) {

        var angle = Math.atan2(
            mouseY - player.y,
            mouseX - player.x
        );

        bullets.push(new Bullet(
            player.x,
            player.y,
            angle
        ));

        heat += 2;
    }

    if (!shooting) {
        heat -= 0.5;
    }

    if (heat < 0) {
        heat = 0;
    }
}

// Update bullets
function updateBullets() {

    for (var i = 0; i < bullets.length; i++) {

        bullets[i].x += bullets[i].xSpeed;
        bullets[i].y += bullets[i].ySpeed;

        if (
            bullets[i].x < 0 ||
            bullets[i].x > canvas.width ||
            bullets[i].y < 0 ||
            bullets[i].y > canvas.height
        ) {
            bullets.splice(i, 1);
            i--;
        }
    }
}

// Update enemies
function updateEnemies() {

    for (var i = 0; i < enemies.length; i++) {

        var dx = player.x - enemies[i].x;
        var dy = player.y - enemies[i].y;

        var distance = Math.sqrt(dx * dx + dy * dy);

        enemies[i].x += (dx / distance) * enemies[i].speed;
        enemies[i].y += (dy / distance) * enemies[i].speed;

        // Enemy touches player
        if (distance < enemies[i].radius + 15) {
            gameState = "gameover";
        }

        // Bullet hits enemy
        for (var j = 0; j < bullets.length; j++) {

            var bx = bullets[j].x - enemies[i].x;
            var by = bullets[j].y - enemies[i].y;

            var bulletDistance = Math.sqrt(bx * bx + by * by);

            if (bulletDistance < enemies[i].radius + 5) {

                enemies.splice(i, 1);
                bullets.splice(j, 1);

                score++;

                i--;
                break;
            }
        }
    }
}

// Draw player
function drawPlayer() {

    var angle = Math.atan2(
        mouseY - player.y,
        mouseX - player.x
    );

    context.save();

    context.translate(player.x, player.y);
    context.rotate(angle);

    context.fillStyle = "#35d9ff";

    context.beginPath();
    context.moveTo(25, 0);
    context.lineTo(-15, -15);
    context.lineTo(-10, 0);
    context.lineTo(-15, 15);
    context.closePath();

    context.fill();

    context.restore();
}

// Draw enemies
function drawEnemies() {

    context.fillStyle = "red";

    for (var i = 0; i < enemies.length; i++) {

        context.beginPath();

        context.arc(
            enemies[i].x,
            enemies[i].y,
            enemies[i].radius,
            0,
            Math.PI * 2
        );

        context.fill();
    }
}

// Draw bullets
function drawBullets() {

    context.fillStyle = "yellow";

    for (var i = 0; i < bullets.length; i++) {

        context.beginPath();

        context.arc(
            bullets[i].x,
            bullets[i].y,
            5,
            0,
            Math.PI * 2
        );

        context.fill();
    }
}

// Draw rocks
function drawRocks() {

    context.fillStyle = "#777777";

    for (var i = 0; i < rocks.length; i++) {

        context.beginPath();

        context.arc(
            rocks[i].x,
            rocks[i].y,
            rocks[i].radius,
            0,
            Math.PI * 2
        );

        context.fill();

        // Player hits rock
        var dx = player.x - rocks[i].x;
        var dy = player.y - rocks[i].y;

        var distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < rocks[i].radius + 15) {

            player.xSpeed *= -1;
            player.ySpeed *= -1;

            player.x += player.xSpeed * 2;
            player.y += player.ySpeed * 2;
        }
    }
}

// Draw cooling meter
function drawHeat() {

    context.fillStyle = "white";
    context.textAlign = "left";
    context.font = "18px Arial";

    context.fillText("COOLING METER", 20, 30);

    context.fillStyle = "#333333";
    context.fillRect(20, 40, 200, 15);

    context.fillStyle = "cyan";
    context.fillRect(20, 40, heat * 2, 15);

    context.strokeStyle = "white";
    context.strokeRect(20, 40, 200, 15);
}

// Game screen
function updateGame() {

    context.fillStyle = "#080d20";
    context.fillRect(0, 0, canvas.width, canvas.height);

    gameTime++;

    updatePlayer();
    shoot();
    updateBullets();
    updateEnemies();

    // Spawn more enemies as time passes
    spawnTimer++;

    var spawnSpeed = Math.max(20, 100 - gameTime / 60);

    if (spawnTimer > spawnSpeed) {
        spawnEnemy();
        spawnTimer = 0;
    }

    drawRocks();
    drawBullets();
    drawEnemies();
    drawPlayer();
    drawHeat();

    context.fillStyle = "white";
    context.font = "18px Arial";
    context.textAlign = "right";

    context.fillText("Enemies defeated: " + score, 780, 30);
    context.fillText("Time: " + Math.floor(gameTime / 60), 780, 55);
}

// Game over
function drawGameOver() {

    context.fillStyle = "#080d20";
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.fillStyle = "red";
    context.textAlign = "center";
    context.font = "55px Arial";

    context.fillText("GAME OVER", 400, 220);

    context.fillStyle = "white";
    context.font = "25px Arial";

    context.fillText("Enemies defeated: " + score, 400, 290);

    drawButton(300, 350, 200, 55, "PLAY AGAIN");
    drawButton(300, 430, 200, 55, "MAIN MENU");
}

// Mouse position
canvas.addEventListener("mousemove", function(event) {

    var rect = canvas.getBoundingClientRect();

    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;

});

// Mouse click
canvas.addEventListener("mousedown", function(event) {

    var rect = canvas.getBoundingClientRect();

    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;

    if (gameState == "menu") {

        if (x > 300 && x < 500 && y > 330 && y < 385) {
            startGame();
        }

        if (x > 300 && x < 500 && y > 410 && y < 465) {
            gameState = "instructions";
        }
    }

    else if (gameState == "instructions") {

        if (x > 300 && x < 500 && y > 490 && y < 545) {
            gameState = "menu";
        }
    }

    else if (gameState == "game") {
        shooting = true;
    }

    else if (gameState == "gameover") {

        if (x > 300 && x < 500 && y > 350 && y < 405) {
            startGame();
        }

        if (x > 300 && x < 500 && y > 430 && y < 485) {
            gameState = "menu";
        }
    }
});

canvas.addEventListener("mouseup", function() {
    shooting = false;
});

canvas.addEventListener("mouseleave", function() {
    shooting = false;
});

// Keyboard controls
document.addEventListener("keydown", function(event) {
    keys[event.key] = true;
});

document.addEventListener("keyup", function(event) {
    keys[event.key] = false;
});

// Main game loop
function gameLoop() {

    if (gameState == "menu") {
        drawMenu();
    }

    else if (gameState == "instructions") {
        drawInstructions();
    }

    else if (gameState == "game") {
        updateGame();
    }

    else if (gameState == "gameover") {
        drawGameOver();
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
