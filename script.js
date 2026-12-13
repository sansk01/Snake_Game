import {
    FilesetResolver,
    HandLandmarker,
    DrawingUtils
} from "@mediapipe/tasks-vision";

const MEDIAPIPE_WASM_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.0.1/wasm";
const HAND_MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const video = document.getElementById("webcam");
const handCanvas = document.getElementById("handCanvas");
const handCtx = handCanvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const cameraStatusEl = document.getElementById("cameraStatus");
const handStatusEl = document.getElementById("handStatus");
const modeEl = document.getElementById("mode");
const gestureDirectionEl = document.getElementById("gestureDirection");
const restartBtn = document.getElementById("restartBtn");

const box = 30;
const columns = Math.floor(canvas.width / box);
const rows = Math.floor(canvas.height / box);
const boardWidth = columns * box;
const boardHeight = rows * box;
const gameSpeed = 150;

const OPPOSITE_DIRECTION = {
    UP: "DOWN",
    DOWN: "UP",
    LEFT: "RIGHT",
    RIGHT: "LEFT"
};

let handLandmarker = null;
let drawingUtils = null;
let cameraReady = false;
let aiReady = false;
let detectionLoopRunning = false;
let handDetected = false;

let anchorFingerX = null;
let anchorFingerY = null;
let smoothFingerX = null;
let smoothFingerY = null;
let fingerMovementX = 0;
let fingerMovementY = 0;

let lastVideoTime = -1;
let lastDetectionTimestamp = 0;

let snake = [{ x: 10 * box, y: 10 * box }];
let direction = "RIGHT";
let directionQueue = [];
let food = null;

let score = 0;
let highScore = getStoredHighScore();
highScoreEl.textContent = highScore;

let gameOver = false;
let gameWon = false;
let gameOverRendered = false;

function getStoredHighScore() {
    try {
        const stored = Number(localStorage.getItem("highScore"));
        return Number.isFinite(stored) && stored > 0 ? stored : 0;
    } catch {
        return 0;
    }
}

function saveHighScore(value) {
    try {
        localStorage.setItem("highScore", String(value));
    } catch {
        // Ignore storage errors in restricted browsing contexts.
    }
}

function resetFingerTracking() {
    anchorFingerX = null;
    anchorFingerY = null;
    smoothFingerX = null;
    smoothFingerY = null;
    fingerMovementX = 0;
    fingerMovementY = 0;
}

function queueDirection(nextDir) {
    if (gameOver || !OPPOSITE_DIRECTION[nextDir]) {
        return false;
    }

    const lastScheduled =
        directionQueue.length > 0
            ? directionQueue[directionQueue.length - 1]
            : direction;

    if (
        nextDir === lastScheduled ||
        OPPOSITE_DIRECTION[nextDir] === lastScheduled
    ) {
        return false;
    }

    if (directionQueue.length >= 2) {
        return false;
    }

    directionQueue.push(nextDir);
    return true;
}

restartBtn.addEventListener("click", restartGame);
document.addEventListener("keydown", changeDirection);

function changeDirection(event) {
    const key = event.key;

    if (
        key === "ArrowUp" ||
        key === "ArrowDown" ||
        key === "ArrowLeft" ||
        key === "ArrowRight"
    ) {
        event.preventDefault();
    }

    if (gameOver && (key === "Enter" || key === " ")) {
        if (document.activeElement !== restartBtn) {
            event.preventDefault();
            restartGame();
        }
        return;
    }

    const keyMap = {
        ArrowUp: "UP",
        w: "UP",
        W: "UP",
        ArrowDown: "DOWN",
        s: "DOWN",
        S: "DOWN",
        ArrowLeft: "LEFT",
        a: "LEFT",
        A: "LEFT",
        ArrowRight: "RIGHT",
        d: "RIGHT",
        D: "RIGHT"
    };

    const requested = keyMap[key];
    if (requested) {
        queueDirection(requested);
    }
}

function drawSnake() {
    for (let i = snake.length - 1; i >= 0; i--) {
        const segment = snake[i];
        const isHead = i === 0;

        ctx.fillStyle = isHead ? "#00ff66" : "#00cc52";
        ctx.fillRect(segment.x, segment.y, box, box);

        ctx.strokeStyle = "#111";
        ctx.lineWidth = 1;
        ctx.strokeRect(segment.x, segment.y, box, box);
    }
}

function drawFood() {
    if (!food) {
        return;
    }

    ctx.fillStyle = "red";
    ctx.beginPath();
    ctx.arc(
        food.x + box / 2,
        food.y + box / 2,
        box / 2.5,
        0,
        Math.PI * 2
    );
    ctx.fill();
}

function drawGameOver() {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = gameWon ? "#00ff66" : "white";
    ctx.font = "50px Arial";
    ctx.textAlign = "center";
    ctx.fillText(
        gameWon ? "YOU WIN!" : "GAME OVER",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText(
        "Score : " + score,
        canvas.width / 2,
        canvas.height / 2 + 50
    );

    ctx.fillStyle = "#bbbbbb";
    ctx.font = "18px Arial";
    ctx.fillText(
        "Press Space / Enter or click Restart",
        canvas.width / 2,
        canvas.height / 2 + 90
    );
}

function renderBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawFood();
    drawSnake();
}

function generateFood() {
    const occupied = new Set(snake.map((seg) => `${seg.x},${seg.y}`));
    const available = [];

    for (let col = 0; col < columns; col++) {
        for (let row = 0; row < rows; row++) {
            const x = col * box;
            const y = row * box;
            if (!occupied.has(`${x},${y}`)) {
                available.push({ x, y });
            }
        }
    }

    if (available.length === 0) {
        food = null;
        gameWon = true;
        gameOver = true;
        return false;
    }

    food = available[Math.floor(Math.random() * available.length)];
    return true;
}

function restartGame() {
    snake = [{ x: 10 * box, y: 10 * box }];
    direction = "RIGHT";
    directionQueue = [];
    score = 0;
    gameOver = false;
    gameWon = false;
    gameOverRendered = false;

    anchorFingerX = smoothFingerX;
    anchorFingerY = smoothFingerY;
    fingerMovementX = 0;
    fingerMovementY = 0;

    scoreEl.textContent = score;
    gestureDirectionEl.textContent = handDetected ? direction : "Ready";

    generateFood();
    renderBoard();
}

function checkSelfCollision(head, ignoreTail) {
    const limit = ignoreTail ? snake.length - 1 : snake.length;

    for (let i = 0; i < limit; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return true;
        }
    }

    return false;
}

function applyFingerMovement() {
    const movementThreshold = 0.045;
    const absX = Math.abs(fingerMovementX);
    const absY = Math.abs(fingerMovementY);

    if (absX < movementThreshold && absY < movementThreshold) {
        return;
    }

    const requestedDirection =
        absX >= absY
            ? fingerMovementX > 0
                ? "RIGHT"
                : "LEFT"
            : fingerMovementY > 0
              ? "DOWN"
              : "UP";

    const accepted = queueDirection(requestedDirection);

    if (accepted) {
        gestureDirectionEl.textContent = requestedDirection;
    } else if (!gameOver) {
        gestureDirectionEl.textContent =
            requestedDirection === direction
                ? requestedDirection
                : `Blocked (${direction})`;
    }

    anchorFingerX = smoothFingerX;
    anchorFingerY = smoothFingerY;
    fingerMovementX = 0;
    fingerMovementY = 0;
}

function moveSnake() {
    applyFingerMovement();

    if (directionQueue.length > 0) {
        direction = directionQueue.shift();
    }

    let headX = snake[0].x;
    let headY = snake[0].y;

    if (direction === "RIGHT") {
        headX += box;
    } else if (direction === "LEFT") {
        headX -= box;
    } else if (direction === "UP") {
        headY -= box;
    } else if (direction === "DOWN") {
        headY += box;
    }

    if (
        headX < 0 ||
        headY < 0 ||
        headX >= boardWidth ||
        headY >= boardHeight
    ) {
        gameOver = true;
        return;
    }

    const willEat = food !== null && headX === food.x && headY === food.y;
    const newHead = { x: headX, y: headY };

    if (checkSelfCollision(newHead, !willEat)) {
        gameOver = true;
        return;
    }

    snake.unshift(newHead);

    if (willEat) {
        score++;
        scoreEl.textContent = score;

        if (score > highScore) {
            highScore = score;
            saveHighScore(highScore);
            highScoreEl.textContent = highScore;
        }

        generateFood();
    } else {
        snake.pop();
    }
}

function gameLoop() {
    if (gameOver) {
        if (!gameOverRendered) {
            renderBoard();
            drawGameOver();
            gameOverRendered = true;
        }
        return;
    }

    moveSnake();
    renderBoard();

    if (gameOver) {
        drawGameOver();
        gameOverRendered = true;
    }
}

generateFood();
renderBoard();
setInterval(gameLoop, gameSpeed);

function syncHandCanvasSize() {
    if (
        video.videoWidth > 0 &&
        video.videoHeight > 0 &&
        (handCanvas.width !== video.videoWidth ||
            handCanvas.height !== video.videoHeight)
    ) {
        handCanvas.width = video.videoWidth;
        handCanvas.height = video.videoHeight;
    }
}

function startDetectionLoop() {
    if (!aiReady || !cameraReady || detectionLoopRunning) {
        return;
    }

    detectionLoopRunning = true;
    requestAnimationFrame(detectHands);
}

async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        cameraStatusEl.textContent = "Not Supported ❌";
        handStatusEl.textContent = "Unavailable";
        return;
    }

    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: true
        });

        const metadataLoaded = new Promise((resolve) => {
            video.onloadedmetadata = () => {
                syncHandCanvasSize();
                resolve();
            };
        });

        video.srcObject = stream;

        if (video.readyState >= 1) {
            syncHandCanvasSize();
        } else {
            await metadataLoaded;
        }

        await video.play();

        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.addEventListener("ended", () => {
                cameraReady = false;
                detectionLoopRunning = false;
                handDetected = false;
                cameraStatusEl.textContent = "Disconnected ❌";
                handStatusEl.textContent = "Unavailable";
                modeEl.textContent = "Keyboard";
                gestureDirectionEl.textContent = "None";
                resetFingerTracking();
                handCtx.clearRect(0, 0, handCanvas.width, handCanvas.height);
            });
        }

        cameraReady = true;
        cameraStatusEl.textContent = "Connected ✅";
        handStatusEl.textContent = aiReady ? "Waiting..." : "Loading AI...";
        gestureDirectionEl.textContent = "Ready";
        startDetectionLoop();
    } catch (error) {
        console.error("Camera error:", error);
        cameraReady = false;
        detectionLoopRunning = false;
        cameraStatusEl.textContent = "Camera Denied ❌";
        handStatusEl.textContent = "Unavailable";
        modeEl.textContent = "Keyboard";
    }
}

async function initializeHandLandmarker() {
    try {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);

        handLandmarker = await HandLandmarker.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: HAND_MODEL_URL
            },
            runningMode: "VIDEO",
            numHands: 1
        });

        drawingUtils = new DrawingUtils(handCtx);
        aiReady = true;

        if (cameraReady) {
            handStatusEl.textContent = "Waiting...";
        }

        console.log("✅ Hand Landmarker Loaded");
        startDetectionLoop();
    } catch (error) {
        console.error("Hand Landmarker error:", error);
        aiReady = false;
        detectionLoopRunning = false;
        if (cameraReady) {
            handStatusEl.textContent = "AI Load Error ❌";
        }
        modeEl.textContent = "Keyboard";
    }
}

function drawHandFeedback(landmarks) {
    if (drawingUtils) {
        drawingUtils.drawConnectors(
            landmarks,
            HandLandmarker.HAND_CONNECTIONS,
            {
                color: "rgba(0, 255, 102, 0.45)",
                lineWidth: 2
            }
        );

        drawingUtils.drawLandmarks(landmarks, {
            color: "rgba(255, 255, 255, 0.6)",
            radius: 2.5
        });
    }

    const targetX = smoothFingerX * handCanvas.width;
    const targetY = smoothFingerY * handCanvas.height;

    handCtx.beginPath();
    handCtx.arc(targetX, targetY, 10, 0, Math.PI * 2);
    handCtx.fillStyle = "#00FF66";
    handCtx.fill();

    handCtx.beginPath();
    handCtx.arc(targetX, targetY, 14, 0, Math.PI * 2);
    handCtx.strokeStyle = "white";
    handCtx.lineWidth = 3;
    handCtx.stroke();
}

function detectHands() {
    if (!handLandmarker || !cameraReady) {
        detectionLoopRunning = false;
        return;
    }

    if (
        !video.srcObject ||
        video.paused ||
        video.ended ||
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
    ) {
        requestAnimationFrame(detectHands);
        return;
    }

    syncHandCanvasSize();

    if (video.currentTime === lastVideoTime) {
        requestAnimationFrame(detectHands);
        return;
    }
    lastVideoTime = video.currentTime;

    const now = performance.now();
    const timestamp =
        now > lastDetectionTimestamp ? now : lastDetectionTimestamp + 1;
    lastDetectionTimestamp = timestamp;

    try {
        const results = handLandmarker.detectForVideo(video, timestamp);

        handCtx.clearRect(0, 0, handCanvas.width, handCanvas.height);

        if (results.landmarks && results.landmarks.length > 0) {
            handDetected = true;
            handStatusEl.textContent = "Detected ✅";
            modeEl.textContent = "Gesture";

            const landmarks = results.landmarks[0];
            const indexFinger = landmarks[8];

            const rawX = indexFinger.x;
            const rawY = indexFinger.y;

            if (smoothFingerX === null) {
                smoothFingerX = rawX;
                smoothFingerY = rawY;
                anchorFingerX = rawX;
                anchorFingerY = rawY;
            } else {
                const smoothing = 0.35;
                smoothFingerX += (rawX - smoothFingerX) * smoothing;
                smoothFingerY += (rawY - smoothFingerY) * smoothing;
            }

            if (anchorFingerX !== null && anchorFingerY !== null) {
                fingerMovementX = anchorFingerX - smoothFingerX;
                fingerMovementY = smoothFingerY - anchorFingerY;
                applyFingerMovement();
            }

            drawHandFeedback(landmarks);
        } else {
            if (handDetected || handStatusEl.textContent !== "Not Detected") {
                handDetected = false;
                handStatusEl.textContent = "Not Detected";
                modeEl.textContent = "Keyboard";
                gestureDirectionEl.textContent = "Ready";
                resetFingerTracking();
            }
        }
    } catch (error) {
        console.error("Hand detection error:", error);
    }

    requestAnimationFrame(detectHands);
}

startCamera();
initializeHandLandmarker();
