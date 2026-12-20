
var canvas = document.getElementById("myCanvas");
var context = canvas.getContext("2d");

var gameState = "menu";

var player;
var enemies = [];
var bullets = [];

var keys = {};
var mouseX = 400;
var mouseY = 300;
var shooting = false;

var heat = 0;
var score = 0;
var timer = 0;
var spawnTimer = 0;

function Player() {
    this.x = 400;
    this.y = 300;
    this.xSpeed = 0;
    this.ySpeed = 0;
}

// Start game
function startGame() {
    player = new Player();

    enemies = [];
    bullets = [];

    heat = 0;
    score = 0;
    timer = 0;
    spawnTimer = 0;

    gameState = "game";
}

// Menu
function drawMenu() {
    context.fillStyle = "black";
    context.fillRect(0, 0, 800, 600);

    context.fillStyle = "white";
    context.textAlign = "center";

    context.font = "50px Arial";
    context.fillText("ROAMERS", 400, 200);

    context.font = "20px Arial";
    context.fillText("Ry Seese", 400, 240);

    context.fillRect(300, 300, 200, 50);
    context.fillRect(300, 370, 200, 50);

    context.fillStyle = "black";
    context.fillText("START", 400, 333);
    context.fillText("INSTRUCTIONS", 400, 403);
}

// Instructions
function drawInstructions() {
    context.fillStyle = "black";
    context.fillRect(0, 0, 800, 600);

    context.fillStyle = "white";
    context.textAlign = "center";

    context.font = "35px Arial";
    context.fillText("INSTRUCTIONS", 400, 150);

    context.font = "20px Arial";
    context.fillText("WASD or Arrow Keys - Move", 400, 230);
    context.fillText("Mouse - Aim and Shoot", 400, 280);
    context.fillText("Avoid enemies", 400, 330);
    context.fillText("Do not overheat your weapon", 400, 380);

    context.fillRect(325, 450, 150, 50);

    context.fillStyle = "black";
    context.fillText("BACK", 400, 483);
}

// Spawn enemy
function spawnEnemy() {
    var enemy = {
        x: Math.random() * 800,
        y: Math.random() * 600,
        radius: 12
    };

    enemies.push(enemy);
}

// Update player
function updatePlayer() {

    if (keys["w"] || keys["ArrowUp"]) {
        player.ySpeed -= 0.3;
    }

    if (keys["s"] || keys["ArrowDown"]) {
        player.ySpeed += 0.3;
    }

    if (keys["a"] || keys["ArrowLeft"]) {
        player.xSpeed -= 0.3;
    }

    if (keys["d"] || keys["ArrowRight"]) {
        player.xSpeed += 0.3;
    }

    player.xSpeed *= 0.98;
    player.ySpeed *= 0.98;

    player.x += player.xSpeed;
    player.y += player.ySpeed;

    if (player.x < 15) player.x = 15;
    if (player.x > 785) player.x = 785;

    if (player.y < 15) player.y = 15;
    if (player.y > 585) player.y = 585;
}

// Shooting
function shoot() {

    if (shooting && heat < 100) {

        var angle = Math.atan2(
            mouseY - player.y,
            mouseX - player.x
        );

        bullets.push({
            x: player.x,
            y: player.y,
            xSpeed: Math.cos(angle) * 6,
            ySpeed: Math.sin(angle) * 6
        });

        heat += 2;
    }

    if (!shooting) {
        heat -= 1;
    }

    if (heat < 0) heat = 0;
}

// Update bullets
function updateBullets() {

    for (var i = 0; i < bullets.length; i++) {

        bullets[i].x += bullets[i].xSpeed;
        bullets[i].y += bullets[i].ySpeed;

        if (
            bullets[i].x < 0 ||
            bullets[i].x > 800 ||
            bullets[i].y < 0 ||
            bullets[i].y > 600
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

        if (distance > 0) {
            enemies[i].x += dx / distance;
            enemies[i].y += dy / distance;
        }

        if (distance < 25) {
            gameState = "gameover";
        }

        for (var j = 0; j < bullets.length; j++) {

            var bx = bullets[j].x - enemies[i].x;
            var by = bullets[j].y - enemies[i].y;

            var bulletDistance = Math.sqrt(bx * bx + by * by);

            if (bulletDistance < 15) {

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

    context.fillStyle = "white";

    context.beginPath();
    context.moveTo(20, 0);
    context.lineTo(-10, -10);
    context.lineTo(-10, 10);
    context.closePath();

    context.fill();

    context.restore();
}

// Draw game
function drawGame() {

    context.fillStyle = "black";
    context.fillRect(0, 0, 800, 600);

    updatePlayer();
    shoot();
    updateBullets();
    updateEnemies();

    timer++;
    spawnTimer++;

    if (spawnTimer > 120) {
        spawnEnemy();
        spawnTimer = 0;
    }

    // Player
    drawPlayer();

    // Enemies
    context.fillStyle = "red";

    for (var i = 0; i < enemies.length; i++) {
        context.beginPath();
        context.arc(enemies[i].x, enemies[i].y, 12, 0, Math.PI * 2);
        context.fill();
    }

    // Bullets
    context.fillStyle = "yellow";

    for (var i = 0; i < bullets.length; i++) {
        context.fillRect(bullets[i].x, bullets[i].y, 5, 5);
    }

    // Cooling meter
    context.fillStyle = "white";
    context.fillText("COOLING", 20, 25);

    context.strokeStyle = "white";
    context.strokeRect(20, 35, 150, 12);

    context.fillStyle = "cyan";
    context.fillRect(20, 35, heat * 1.5, 12);

    // Score
    context.fillStyle = "white";
    context.textAlign = "right";
    context.fillText("Score: " + score, 780, 25);
    context.fillText("Time: " + Math.floor(timer / 60), 780, 50);
}

// Game over
function drawGameOver() {

    context.fillStyle = "black";
    context.fillRect(0, 0, 800, 600);

    context.fillStyle = "white";
    context.textAlign = "center";

    context.font = "45px Arial";
    context.fillText("GAME OVER", 400, 250);

    context.font = "20px Arial";
    context.fillText("Score: " + score, 400, 300);

    context.fillRect(300, 350, 200, 50);

    context.fillStyle = "black";
    context.fillText("PLAY AGAIN", 400, 383);
}

// Mouse
canvas.addEventListener("mousemove", function(event) {
    var rect = canvas.getBoundingClientRect();

    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
});

canvas.addEventListener("mousedown", function(event) {

    var rect = canvas.getBoundingClientRect();

    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;

    if (gameState == "menu") {

        if (y > 300 && y < 350) {
            startGame();
        }

        if (y > 370 && y < 420) {
            gameState = "instructions";
        }
    }

    else if (gameState == "instructions") {

        if (y > 450 && y < 500) {
            gameState = "menu";
        }
    }

    else if (gameState == "game") {
        shooting = true;
    }

    else if (gameState == "gameover") {
        startGame();
    }
});

canvas.addEventListener("mouseup", function() {
    shooting = false;
});

// Keyboard
document.addEventListener("keydown", function(event) {
    keys[event.key] = true;
});

document.addEventListener("keyup", function(event) {
    keys[event.key] = false;
});

// Main loop
function gameLoop() {

    if (gameState == "menu") {
        drawMenu();
    }

    else if (gameState == "instructions") {
        drawInstructions();
    }

    else if (gameState == "game") {
        drawGame();
    }

    else if (gameState == "gameover") {
        drawGameOver();
    }

    requestAnimationFrame(gameLoop);
}

gameLoop();
