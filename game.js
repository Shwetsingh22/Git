// Get canvas and context
const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

// Game constants
const PADDLE_WIDTH = 12;
const PADDLE_HEIGHT = 80;
const BALL_RADIUS = 10;
const PLAYER_X = 30;
const AI_X = canvas.width - 30 - PADDLE_WIDTH;
const PADDLE_COLOR = "#00adb5";
const AI_COLOR = "#ff5722";
const BALL_COLOR = "#ffd600";
const WALL_COLOR = "#393e46";

// Game state
let playerY = (canvas.height - PADDLE_HEIGHT) / 2;
let aiY = (canvas.height - PADDLE_HEIGHT) / 2;
let ballX = canvas.width / 2;
let ballY = canvas.height / 2;
let ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
let ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);

let playerScore = 0;
let aiScore = 0;

// Mouse control for player paddle
canvas.addEventListener('mousemove', (evt) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = evt.clientY - rect.top;
    playerY = mouseY - PADDLE_HEIGHT / 2;
    // Clamp paddle within canvas
    playerY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, playerY));
});

// Draw everything
function draw() {
    // Background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Walls (top and bottom)
    ctx.fillStyle = WALL_COLOR;
    ctx.fillRect(0, 0, canvas.width, 8);
    ctx.fillRect(0, canvas.height - 8, canvas.width, 8);

    // Middle line
    ctx.setLineDash([8, 16]);
    ctx.strokeStyle = "#393e46";
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Player paddle
    ctx.fillStyle = PADDLE_COLOR;
    ctx.fillRect(PLAYER_X, playerY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // AI paddle
    ctx.fillStyle = AI_COLOR;
    ctx.fillRect(AI_X, aiY, PADDLE_WIDTH, PADDLE_HEIGHT);

    // Ball
    ctx.beginPath();
    ctx.arc(ballX, ballY, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = BALL_COLOR;
    ctx.fill();

    // Scores
    ctx.font = "32px monospace";
    ctx.fillStyle = "#fff";
    ctx.fillText(playerScore, canvas.width / 4, 45);
    ctx.fillText(aiScore, canvas.width * 3 / 4, 45);
}

// Ball and paddle movement, AI, collision
function update() {
    // Move ball
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    // Top and bottom wall collision
    if (ballY - BALL_RADIUS <= 8 || ballY + BALL_RADIUS >= canvas.height - 8) {
        ballSpeedY = -ballSpeedY;
        ballY = ballY - BALL_RADIUS < 8 ? 8 + BALL_RADIUS : ballY;
        ballY = ballY + BALL_RADIUS > canvas.height - 8 ? canvas.height - 8 - BALL_RADIUS : ballY;
    }

    // Player paddle collision
    if (ballX - BALL_RADIUS <= PLAYER_X + PADDLE_WIDTH &&
        ballY + BALL_RADIUS >= playerY &&
        ballY - BALL_RADIUS <= playerY + PADDLE_HEIGHT) {
        ballSpeedX = -ballSpeedX * 1.05;
        // Add "spin" based on where it hits the paddle
        let collidePoint = (ballY - (playerY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ballSpeedY = collidePoint * 5;
        ballX = PLAYER_X + PADDLE_WIDTH + BALL_RADIUS;
    }

    // AI paddle collision
    if (ballX + BALL_RADIUS >= AI_X &&
        ballY + BALL_RADIUS >= aiY &&
        ballY - BALL_RADIUS <= aiY + PADDLE_HEIGHT) {
        ballSpeedX = -ballSpeedX * 1.05;
        let collidePoint = (ballY - (aiY + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2);
        ballSpeedY = collidePoint * 5;
        ballX = AI_X - BALL_RADIUS;
    }

    // Score: Player missed
    if (ballX - BALL_RADIUS < 0) {
        aiScore++;
        resetBall();
    }
    // Score: AI missed
    if (ballX + BALL_RADIUS > canvas.width) {
        playerScore++;
        resetBall();
    }

    // AI movement (simple: follow ball with delay)
    let aiCenter = aiY + PADDLE_HEIGHT / 2;
    if (aiCenter < ballY - 20) {
        aiY += Math.min(5, ballY - aiCenter);
    } else if (aiCenter > ballY + 20) {
        aiY -= Math.min(5, aiCenter - ballY);
    }
    // Clamp AI paddle
    aiY = Math.max(0, Math.min(canvas.height - PADDLE_HEIGHT, aiY));
}

function resetBall() {
    ballX = canvas.width / 2;
    ballY = canvas.height / 2;
    // Randomize direction, keep ball speed reasonable
    ballSpeedX = 5 * (Math.random() > 0.5 ? 1 : -1);
    ballSpeedY = 3 * (Math.random() > 0.5 ? 1 : -1);
}

// Main game loop
function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// Start game
loop();