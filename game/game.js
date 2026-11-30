
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const nextCanvas = document.getElementById("next");
const nextCtx = nextCanvas.getContext("2d");

const COLS = 10;
const ROWS = 20;
const SIZE = 30;

const colors = [
    null,
    "#00eaff",
    "#2563eb",
    "#f59e0b",
    "#facc15",
    "#22c55e",
    "#a855f7",
    "#ef4444"
];

const shapes = [
    null,
    [[1, 1, 1, 1]],
    [[2, 0, 0], [2, 2, 2]],
    [[0, 0, 3], [3, 3, 3]],
    [[4, 4], [4, 4]],
    [[0, 5, 5], [5, 5, 0]],
    [[0, 6, 0], [6, 6, 6]],
    [[7, 7, 0], [0, 7, 7]]
];

let board;
let player;
let nextPiece;

let score = 0;
let level = 1;
let lines = 0;

let running = false;
let paused = false;
let gameOver = false;

let dropCounter = 0;
let dropInterval = 800;
let lastTime = 0;

function createBoard() {
    return Array.from(
        { length: ROWS },
        () => Array(COLS).fill(0)
    );
}

function randomPiece() {
    const type = Math.floor(Math.random() * 7) + 1;

    return {
        matrix: shapes[type].map(row => [...row]),
        x: 0,
        y: 0
    };
}

function drawMatrix(context, matrix, offset, size) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (!value) return;

            context.fillStyle = colors[value];

            context.fillRect(
                (x + offset.x) * size,
                (y + offset.y) * size,
                size - 1,
                size - 1
            );

            context.strokeStyle = "rgba(255,255,255,0.25)";

            context.strokeRect(
                (x + offset.x) * size,
                (y + offset.y) * size,
                size - 1,
                size - 1
            );
        });
    });
}

function drawBoard() {
    ctx.fillStyle = "#080e1c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1c2b40";

    for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * SIZE, 0);
        ctx.lineTo(x * SIZE, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * SIZE);
        ctx.lineTo(canvas.width, y * SIZE);
        ctx.stroke();
    }

    drawMatrix(ctx, board, { x: 0, y: 0 }, SIZE);

    if (player) {
        drawMatrix(ctx, player.matrix, player, SIZE);
    }
}

function drawNext() {
    nextCtx.fillStyle = "#080e1c";
    nextCtx.fillRect(0, 0, 120, 120);

    const matrix = nextPiece.matrix;

    drawMatrix(
        nextCtx,
        matrix,
        {
            x: (4 - matrix[0].length) / 2,
            y: (4 - matrix.length) / 2
        },
        25
    );
}

function collide(board, player) {
    const matrix = player.matrix;

    for (let y = 0; y < matrix.length; y++) {
        for (let x = 0; x < matrix[y].length; x++) {
            if (!matrix[y][x]) continue;

            const px = x + player.x;
            const py = y + player.y;

            if (
                px < 0 ||
                px >= COLS ||
                py >= ROWS ||
                (py >= 0 && board[py][px] !== 0)
            ) {
                return true;
            }
        }
    }

    return false;
}

function merge() {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                board[y + player.y][x + player.x] = value;
            }
        });
    });
}

function clearLines() {
    let cleared = 0;

    outer:
    for (let y = ROWS - 1; y >= 0; y--) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x] === 0) {
                continue outer;
            }
        }

        board.splice(y, 1);
        board.unshift(Array(COLS).fill(0));

        cleared++;
        y++;
    }

    if (cleared > 0) {
        const points = [0, 100, 300, 500, 800];

        score += points[cleared] * level;
        lines += cleared;

        level = Math.floor(lines / 10) + 1;

        dropInterval = Math.max(
            100,
            800 - (level - 1) * 70
        );

        updateInfo();
    }
}

function spawnPiece() {
    player = nextPiece;

    player.x = Math.floor(
        (COLS - player.matrix[0].length) / 2
    );

    player.y = 0;

    nextPiece = randomPiece();

    drawNext();

    if (collide(board, player)) {
        endGame();
    }
}

function move(direction) {
    player.x += direction;

    if (collide(board, player)) {
        player.x -= direction;
    }
}

function rotate() {
    const matrix = player.matrix;

    const rotated = matrix[0].map((_, index) =>
        matrix.map(row => row[index]).reverse()
    );

    const previous = player.matrix;

    player.matrix = rotated;

    if (collide(board, player)) {
        player.matrix = previous;
    }
}

function drop() {
    player.y++;

    if (collide(board, player)) {
        player.y--;

        merge();
        clearLines();
        spawnPiece();
    }

    dropCounter = 0;
}

function hardDrop() {
    while (!collide(board, player)) {
        player.y++;
    }

    player.y--;

    merge();
    clearLines();
    spawnPiece();

    dropCounter = 0;
}

function updateInfo() {
    document.getElementById("score").textContent = score;
    document.getElementById("level").textContent = level;
    document.getElementById("lines").textContent = lines;
}

function endGame() {
    running = false;
    gameOver = true;

    document.getElementById("message").textContent =
        "GAME OVER! 최종 점수: " + score;
}

function startGame() {
    board = createBoard();

    score = 0;
    level = 1;
    lines = 0;

    dropCounter = 0;
    dropInterval = 800;

    running = true;
    paused = false;
    gameOver = false;

    document.getElementById("message").textContent = "";

    nextPiece = randomPiece();

    spawnPiece();
    updateInfo();

    lastTime = performance.now();
}

function togglePause() {
    if (!running && !paused) return;

    paused = !paused;
    running = !paused;

    document.getElementById("message").textContent =
        paused ? "PAUSED" : "";
}

document.getElementById("start").addEventListener(
    "click",
    startGame
);

document.getElementById("pause").addEventListener(
    "click",
    togglePause
);

document.addEventListener("keydown", e => {
    if (!running || !player) return;

    if ([
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Space"
    ].includes(e.code)) {
        e.preventDefault();
    }

    switch (e.code) {
        case "ArrowLeft":
            move(-1);
            break;

        case "ArrowRight":
            move(1);
            break;

        case "ArrowUp":
            rotate();
            break;

        case "ArrowDown":
            drop();
            score++;
            updateInfo();
            break;

        case "Space":
            hardDrop();
            break;
    }
});

function update(time = 0) {
    const delta = time - lastTime;
    lastTime = time;

    if (running) {
        dropCounter += delta;

        if (dropCounter > dropInterval) {
            drop();
        }
    }

    drawBoard();

    requestAnimationFrame(update);
}

requestAnimationFrame(update);
