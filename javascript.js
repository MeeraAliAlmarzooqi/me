let JUMP_VELOCTY = 15,
    gravity = -0.5,
    ground_level = 300;

let dino = document.querySelector(".dino-sprite");

let jumping = false,
    dinoVelocity = 0,
    dinoPosBottom = 300;

let gameover = true,
    gameSpeed = 0.8,
    score = 0;

let cactusRate = 1500, lastCactusTime = 0, cactusArray = [];

// DOM Elements for UI
const startDialog = document.getElementById('start-game-dialog');
const gameDialog = document.getElementById('game-dialog');
const startBtn = document.getElementById('start-game-button');
const restartBtn = document.getElementById('play-again');
const scoreDisplay = document.getElementById('dialog-score');
const highScoreDisplay = document.getElementById('high-score-number');

// Jump controls
document.addEventListener("keydown", (e) => {
    if (e.code === 'Space' && !jumping && !gameover) {
        jumping = true;
        dinoVelocity = JUMP_VELOCTY;
    }
});


function resetGame() {
    // Reset variables    
    jumping = false;
    dinoPosBottom = ground_level;
    dinoVelocity = 0;
    gameover = false;
    gameSpeed = 0.8;
    score = 0;
    lastCactusTime = performance.now();

    // Clear old elements from the map
    document.querySelector('.cactuses').innerHTML = '';
    cactusArray = [];

    // Hide menus
    startDialog.style.display = 'none';
    gameDialog.style.display = 'none';

    // Kickstart gameloop
    requestAnimationFrame(gameloop);
}

function handleGameOver() {
    gameover = true;

    // LocalStorage High Score Management
    let currentHighScore = localStorage.getItem('dinoHighScore') || 0;
    if (score > currentHighScore) {
        currentHighScore = score;
        localStorage.setItem('dinoHighScore', score);
    }

    // Display current stats to player
    scoreDisplay.textContent = score;
    highScoreDisplay.textContent = currentHighScore;
    gameDialog.style.display = 'block';
}




function gameloop(currentTime) {
    if (gameover) return;

    // Physics Engine
    dinoPosBottom += dinoVelocity;
    dinoVelocity += gravity;

    if (dinoPosBottom <= ground_level) {
        jumping = false;
        dinoPosBottom = ground_level;
        dinoVelocity = 0;
    }

    // Move & Score Cactuses
    cactusArray.forEach(c => {
        c.cactusPositionLeft -= gameSpeed;
        if (c.cactusPositionLeft < -10) {
            c.item.remove();
            score++;
            c.remove = true;
        }
    });
    cactusArray = cactusArray.filter(c => !c.remove);
    gameSpeed += 0.0002;

    // Collision Registry
    let dinoBox = dino.getBoundingClientRect();
    cactusArray.forEach(c => {
        let box = c.item.getBoundingClientRect();
        if (dinoBox.right > box.left && box.right > dinoBox.left && dinoBox.bottom > box.top) {
            handleGameOver();
        }
    });

    // Drawing updates
    dino.style.bottom = `${dinoPosBottom}px`;
    cactusArray.forEach(c => c.item.style.left = `${c.cactusPositionLeft}%`);

    // Spawner engine
    if (currentTime - lastCactusTime > cactusRate) {
        lastCactusTime = currentTime;
        const img = document.createElement('img');
        img.src = "cactus1.png";
        img.className = "cactus cactus1";
        document.querySelector('.cactuses').appendChild(img);
        cactusArray.push({ item: img, cactusPositionLeft: 120, remove: false });
    }

    if (!gameover) requestAnimationFrame(gameloop);
}

// Menu Navigation Hooks
startBtn.onclick = resetGame;
restartBtn.onclick = resetGame;