const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const BLOCK = 30;
const COLS = 10;
const ROWS = 20;

const field = Array.from({ length: ROWS }, () => Array(COLS).fill(0));

const TETROMINOS = {
    I: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    O: [
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [0, 1, 1, 0],
        [0, 0, 0, 0]
    ],
    T: [
        [0, 0, 0, 0],
        [1, 1, 1, 0],
        [0, 1, 0, 0],
        [0, 0, 0, 0]
    ],
    L: [
        [0, 0, 0, 0],
        [1, 1, 1, 0],
        [1, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    J: [
        [0, 0, 0, 0],
        [1, 1, 1, 0],
        [0, 0, 1, 0],
        [0, 0, 0, 0]
    ],
    S: [
        [0, 0, 0, 0],
        [0, 1, 1, 0],
        [1, 1, 0, 0],
        [0, 0, 0, 0]
    ],
    Z: [
        [0, 0, 0, 0],
        [1, 1, 0, 0],
        [0, 1, 1, 0],
        [0, 0, 0, 0]
    ]
};

const COLORS = {
    I: "cyan",
    O: "yellow",
    T: "purple",
    L: "orange",
    J: "blue",
    S: "green",
    Z: "red"
};

function randomPiece() {
    const keys = Object.keys(TETROMINOS);
    const key = keys[Math.floor(Math.random() * keys.length)];
    
    return {
        shape: TETROMINOS[key].map(row => [...row]), // 深いコピー
        color: COLORS[key]
    };
}

document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowUp") rotatePiece();   // ← 回転追加
});

function drawBlock(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * BLOCK, y * BLOCK, BLOCK - 1, BLOCK - 1);
}


function drawPiece() {
    piece.shape.forEach((row, dy) => {
        row.forEach((value, dx) => {
            if (value) drawBlock(piece.x + dx, piece.y + dy, piece.color);
        });
    });
}

function collide(piece, offsetX, offsetY) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                let newX = piece.x + x + offsetX;
                let newY = piece.y + y + offsetY;

                // フィールド外 or 既にブロックがある
                if (
                    newX < 0 ||
                    newX >= COLS ||
                    newY >= ROWS ||
                    (newY >= 0 && field[newY][newX])
                ) {
                    return true;
                }
            }
        }
    }
    return false;
}

function move(dir) {
    // dir = -1（左） or 1（右）
    if (!collide(piece, dir, 0)) {
        piece.x += dir;
    }
}

// ★ 回転（行列を90度回転）
function rotate(matrix) {
    const N = matrix.length;
    const result = Array.from({ length: N }, () => Array(N).fill(0));

    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            result[x][N - 1 - y] = matrix[y][x];
        }
    }
    return result;
}

// ★ 回転を試す
function rotatePiece() {
    const newShape = rotate(piece.shape);
    const oldShape = piece.shape;

    piece.shape = newShape;

    // 衝突したら元に戻す
    if (collide(piece, 0, 0)) {
        piece.shape = oldShape;
    }
}

function fixPiece() {
    piece.shape.forEach((row, dy) => {
        row.forEach((value, dx) => {
            if (value) {
                field[piece.y + dy][piece.x + dx] = piece.color;
            }
        });
    });

    clearLines();
}

function clearLines() {
    for (let y = ROWS - 1; y >= 0; y--) {
        // 1行すべて埋まっているか？
        if (field[y].every(cell => cell !== 0)) {

            // その行を削除
            field.splice(y, 1);

            // 一番上に空行を追加
            field.unshift(Array(COLS).fill(0));

            // 同じ y をもう一度チェックするために y++ する
            y++;
        }
    }
}

function spawnPiece() {
    const p = randomPiece();
    piece = {
        x: 3,
        y: 0,
        shape: p.shape,
        color: p.color
    };
}

function drawField() {
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (field[y][x]) drawBlock(x, y, field[y][x]);
        }
    }
}

let dropCounter = 0;
let dropInterval = 300; // ← 落下速度（ミリ秒）

function update(time = 0) {
    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;

    // 一定時間ごとに1マス落下
    if (dropCounter > dropInterval) {
        if (!collide(piece, 0, 1)) {
            piece.y++;
        } else {
            fixPiece();
            spawnPiece();
        }
        dropCounter = 0;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawField();
    drawPiece();

    requestAnimationFrame(update);
}

let lastTime = 0;

spawnPiece();
update();
