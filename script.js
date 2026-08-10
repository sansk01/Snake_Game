import {
    FilesetResolver,
    HandLandmarker,
    DrawingUtils
} from "@mediapipe/tasks-vision";

let handLandmarker;
let drawingUtils;

let lastFingerX = null;
let lastFingerY = null;

let smoothFingerX = null;
let smoothFingerY = null;

let fingerMovementX = 0;
let fingerMovementY = 0;


const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const box = 30;
const columns = canvas.width / box;
const rows = canvas.height / box;

const gameSpeed = 150;
let snake = [
    { x: 10 * box, y: 10 * box }
];

let direction = "RIGHT";
let food = {
    x: 0,
    y: 0
};



let score = 0;

let highScore =
    localStorage.getItem("highScore") || 0;

document.getElementById("highScore").textContent =
    highScore;

let gameOver = false;

 

const restartBtn =
    document.getElementById("restartBtn");

restartBtn.addEventListener(
    "click",
    restartGame
);


document.addEventListener(
    "keydown",
    changeDirection
);

function changeDirection(event) {

    const key = event.key;

    if (
        key === "ArrowUp" &&
        direction !== "DOWN"
    ) {
        direction = "UP";
    }

    if (
        key === "ArrowDown" &&
        direction !== "UP"
    ) {
        direction = "DOWN";
    }

    if (
        key === "ArrowLeft" &&
        direction !== "RIGHT"
    ) {
        direction = "LEFT";
    }

    if (
        key === "ArrowRight" &&
        direction !== "LEFT"
    ) {
        direction = "RIGHT";
    }
}


function drawSnake() {

    snake.forEach(segment => {

        ctx.fillStyle = "#00ff66";

        ctx.fillRect(
            segment.x,
            segment.y,
            box,
            box
        );

        ctx.strokeStyle = "#111";

        ctx.strokeRect(
            segment.x,
            segment.y,
            box,
            box
        );

    });
}


function drawFood() {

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

    ctx.fillStyle =
        "rgba(0,0,0,0.7)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.fillStyle = "white";

    ctx.font = "50px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2
    );

    ctx.font = "30px Arial";

    ctx.fillText(
        "Score : " + score,
        canvas.width / 2,
        canvas.height / 2 + 50
    );
}

function generateFood() {

    let validPosition = false;

    while (!validPosition) {

        validPosition = true;

        food = {

            x:
                Math.floor(
                    Math.random() * columns
                ) * box,

            y:
                Math.floor(
                    Math.random() * rows
                ) * box
        };


        for (
            let i = 0;
            i < snake.length;
            i++
        ) {

            if (
                snake[i].x === food.x &&
                snake[i].y === food.y
            ) {

                validPosition = false;

                break;
            }
        }
    }
}

function restartGame() {

    snake = [
        { x: 10 * box, y: 10 * box }
    ];

    direction = "RIGHT";

    score = 0;

    gameOver = false;

    fingerMovementX = 0;
    fingerMovementY = 0;

    document.getElementById(
        "score"
    ).textContent = score;

    generateFood();
}


function checkSelfCollision(head) {

    for (
        let i = 1;
        i < snake.length;
        i++
    ) {

        if (
            snake[i].x === head.x &&
            snake[i].y === head.y
        ) {

            return true;
        }
    }

    return false;
}


function applyFingerMovement() {

    const movementThreshold = 0.018;


    // ==================================
    // HORIZONTAL MOVEMENT
    // ==================================

    if (
        Math.abs(fingerMovementX) >
        movementThreshold &&
        Math.abs(fingerMovementX) >
        Math.abs(fingerMovementY)
    ) {

        if (fingerMovementX > 0) {

            if (direction !== "LEFT") {
                direction = "RIGHT";
            }

        } else {

            if (direction !== "RIGHT") {
                direction = "LEFT";
            }
        }


        document.getElementById(
            "gestureDirection"
        ).textContent =
            direction;


        // IMPORTANT:
        // Completely clear the movement
        fingerMovementX = 0;
        fingerMovementY = 0;

        return;
    }


    // ==================================
    // VERTICAL MOVEMENT
    // ==================================

    if (
        Math.abs(fingerMovementY) >
        movementThreshold &&
        Math.abs(fingerMovementY) >
        Math.abs(fingerMovementX)
    ) {

        if (fingerMovementY > 0) {

            if (direction !== "UP") {
                direction = "DOWN";
            }

        } else {

            if (direction !== "DOWN") {
                direction = "UP";
            }
        }


        document.getElementById(
            "gestureDirection"
        ).textContent =
            direction;


        // Clear movement
        fingerMovementX = 0;
        fingerMovementY = 0;
    }
}

function moveSnake() {

    applyFingerMovement();


    let headX = snake[0].x;
    let headY = snake[0].y;

    if (direction === "RIGHT") {
        headX += box;
    }

    else if (direction === "LEFT") {
        headX -= box;
    }

    else if (direction === "UP") {
        headY -= box;
    }

    else if (direction === "DOWN") {
        headY += box;
    }

    if (
        headX < 0 ||
        headY < 0 ||
        headX >= canvas.width ||
        headY >= canvas.height
    ) {

        gameOver = true;
        return;
    }


    const newHead = {
        x: headX,
        y: headY
    };

    if (checkSelfCollision(newHead)) {

        gameOver = true;
        return;
    }

    snake.unshift(newHead);

    if (
        headX === food.x &&
        headY === food.y
    ) {

        score++;

        document.getElementById(
            "score"
        ).textContent = score;


        if (score > highScore) {

            highScore = score;

            localStorage.setItem(
                "highScore",
                highScore
            );

            document.getElementById(
                "highScore"
            ).textContent = highScore;
        }


        generateFood();

    }

    else {

        snake.pop();
    }
}

function gameLoop() {

    if (gameOver) {

        drawGameOver();

        return;
    }


    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    moveSnake();


    if (gameOver) {

        drawGameOver();

        return;
    }


    drawFood();

    drawSnake();
}


generateFood();

setInterval(
    gameLoop,
    gameSpeed
);

const video =
    document.getElementById("webcam");

const handCanvas =
    document.getElementById("handCanvas");

const handCtx =
    handCanvas.getContext("2d");


async function startCamera() {

    try {

        const stream =
            await navigator.mediaDevices
                .getUserMedia({
                    video: true
                });


        video.srcObject = stream;


        await new Promise(resolve => {

            video.onloadedmetadata =
                () => {

                    handCanvas.width =
                        video.videoWidth;

                    handCanvas.height =
                        video.videoHeight;

                    resolve();
                };
        });


        await video.play();


        document.getElementById(
            "cameraStatus"
        ).textContent =
            "Connected ✅";


        document.getElementById(
            "handStatus"
        ).textContent =
            "Waiting...";


        document.getElementById(
            "gestureDirection"
        ).textContent =
            "Ready";

    }

    catch (error) {

        console.error(
            "Camera error:",
            error
        );


        document.getElementById(
            "cameraStatus"
        ).textContent =
            "Camera Denied ❌";
    }
}


startCamera();

async function initializeHandLandmarker() {

    try {

        const vision =
            await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm"
            );


        handLandmarker =
            await HandLandmarker.createFromOptions(
                vision,
                {

                    baseOptions: {

                        modelAssetPath:
                            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
                    },


                    runningMode: "VIDEO",

                    numHands: 1
                }
            );


        drawingUtils =
            new DrawingUtils(handCtx);


        console.log(
            "✅ Hand Landmarker Loaded"
        );


        detectHands();

    }

    catch (error) {

        console.error(
            "Hand Landmarker error:",
            error
        );
    }
}


initializeHandLandmarker();


async function detectHands() {

    if (!handLandmarker) {
        requestAnimationFrame(detectHands);
        return;
    }

    if (
        video.readyState < 2 ||
        video.videoWidth === 0 ||
        video.videoHeight === 0
    ) {
        requestAnimationFrame(detectHands);
        return;
    }
    const results =
        handLandmarker.detectForVideo(
            video,
            performance.now()
        );
    handCtx.clearRect(
        0,
        0,
        handCanvas.width,
        handCanvas.height
    );

    if (results.landmarks.length > 0) {

        document.getElementById(
            "handStatus"
        ).textContent = "Detected ✅";

        document.getElementById(
            "mode"
        ).textContent = "Gesture";

        const landmarks = results.landmarks[0];

        const indexFinger = landmarks[8];

        const rawX = indexFinger.x;
        const rawY = indexFinger.y;

        if (smoothFingerX === null) {

            smoothFingerX = rawX;
            smoothFingerY = rawY;

        } else {

            const smoothing = 0.25;

            smoothFingerX =
                smoothFingerX +
                (rawX - smoothFingerX) *
                smoothing;

            smoothFingerY =
                smoothFingerY +
                (rawY - smoothFingerY) *
                smoothing;
        }

        if (
            lastFingerX !== null &&
            lastFingerY !== null
        ) {

            const dx =
                lastFingerX - smoothFingerX;

            const dy =
                smoothFingerY - lastFingerY;

            if (Math.abs(dx) > 0.008) {

                fingerMovementX += dx;
            }

            if (Math.abs(dy) > 0.008) {

                fingerMovementY += dy;
            }
        }

        lastFingerX = smoothFingerX;
        lastFingerY = smoothFingerY;


        const targetX =
            smoothFingerX *
            handCanvas.width;

        const targetY =
            smoothFingerY *
            handCanvas.height;

        handCtx.beginPath();

        handCtx.arc(
            targetX,
            targetY,
            10,
            0,
            Math.PI * 2
        );

        handCtx.fillStyle =
            "#00FF66";

        handCtx.fill();

        handCtx.beginPath();

        handCtx.arc(
            targetX,
            targetY,
            14,
            0,
            Math.PI * 2
        );

        handCtx.strokeStyle =
            "white";

        handCtx.lineWidth = 3;

        handCtx.stroke();
    }

    else {

        document.getElementById(
            "handStatus"
        ).textContent = "Not Detected";

        document.getElementById(
            "mode"
        ).textContent = "Keyboard";

        document.getElementById(
            "gestureDirection"
        ).textContent = "Ready";

        lastFingerX = null;
        lastFingerY = null;

        smoothFingerX = null;
        smoothFingerY = null;

        fingerMovementX = 0;
        fingerMovementY = 0;
    }


    requestAnimationFrame(
        detectHands
    );
}