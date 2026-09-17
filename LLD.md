# Low-Level Design (LLD)

## Project: Nokia Snake Game — Hand Gesture Controlled

### 1. Core Data Structures

#### Snake
The snake is represented as an array of coordinate objects.

```js
snake = [
  { x: 100, y: 100 },
  { x: 80, y: 100 },
  { x: 60, y: 100 }
];
```

Each object represents one snake segment.

#### Direction
```js
direction = "RIGHT";
```

Possible values:
- `UP`
- `DOWN`
- `LEFT`
- `RIGHT`

#### Food
```js
food = {
  x: 200,
  y: 120
};
```

#### Game State
Typical state values include:
```js
score
gameOver
gameRunning
```

### 2. Main Functions

#### `startGame()`
Initializes or starts a game session.

Responsibilities:
- Reset snake.
- Reset score.
- Reset direction.
- Generate food.
- Start the game loop.

#### `moveSnake()`
Updates the snake's position.

Responsibilities:
1. Read the current direction.
2. Calculate the new head position.
3. Add the new head.
4. Remove the tail when food was not eaten.
5. Check collisions.
6. Check food collection.

#### `applyFingerMovement()`
Uses the current hand/finger detection result to determine the requested direction.

Responsibilities:
- Read the detected finger/hand position.
- Compare movement along the X/Y axes.
- Convert movement into one of four directions.
- Reject an immediate opposite direction when required.

#### `drawGame()`
Renders the current game state on the Canvas.

Responsibilities:
- Clear the canvas.
- Draw food.
- Draw snake.
- Draw other game UI elements.

#### `generateFood()`
Creates a random valid food coordinate.

Responsibilities:
- Keep food inside the board.
- Avoid invalid positions.
- Return/update the food coordinate.

#### `checkCollision()`
Checks whether the snake has collided with:
- The wall.
- Its own body.

Returns a boolean or triggers game-over behavior.

#### `handleKeyDown(event)`
Processes keyboard input.

Example:
```text
ArrowUp    → UP
ArrowDown  → DOWN
ArrowLeft  → LEFT
ArrowRight → RIGHT
```

### 3. Game Loop

```text
Start
  ↓
Read Input
  ↓
Calculate New Direction
  ↓
Move Snake
  ↓
Check Food Collision
  ↓
Check Wall/Self Collision
  ↓
Update Score/State
  ↓
Render Canvas
  ↓
Wait for Next Tick
  ↓
Repeat
```

### 4. Direction Validation

The snake should not immediately reverse direction.

For example:

```text
Current: RIGHT
Requested: LEFT
Result: Ignore request
```

Valid examples:

```text
RIGHT → UP
RIGHT → DOWN
UP    → LEFT
UP    → RIGHT
```

### 5. Food Collision Logic

```text
If snake head position == food position
    score += 1
    grow snake
    generate new food
Else
    remove snake tail
```

### 6. Collision Logic

#### Wall Collision
Game over if:

```text
head.x < 0
OR head.x >= canvas width
OR head.y < 0
OR head.y >= canvas height
```

#### Self Collision
Game over if the new head overlaps any existing body segment.

### 7. Gesture Processing

```text
Camera Frame
    ↓
MediaPipe Hand Landmarker
    ↓
Hand/Finger Landmarks
    ↓
Select relevant landmark(s)
    ↓
Compare X and Y movement
    ↓
Choose dominant axis
    ↓
Set requested direction
```

The gesture algorithm should use a threshold so tiny hand movements do not continuously change the snake direction.

### 8. Timing / Speed

The game loop should use a controlled update interval rather than moving the snake as fast as possible.

Conceptually:

```js
setInterval(moveSnake, GAME_SPEED);
```

A larger `GAME_SPEED` value produces slower snake movement.

### 9. Error Handling
- If camera permission is denied, keyboard controls should remain usable.
- If no hand is detected, the current direction should remain unchanged.
- Invalid direction changes should be ignored.
- The game should not crash when MediaPipe temporarily fails to detect a hand.

### 10. Testing Checklist

#### Game
- Start game.
- Restart game.
- Move in all four directions.
- Eat food.
- Verify score.
- Verify snake growth.
- Verify wall collision.
- Verify self collision.

#### Controls
- Test every keyboard direction.
- Test opposite-direction prevention.
- Test gesture direction changes.
- Test no-hand detection.
- Test camera permission denial.

#### UI
- Score updates correctly.
- Game-over state appears.
- Restart works.
- Canvas renders correctly.

### 11. Suggested Project Structure

```text
Snake_Game/
├── public/
├── src/
├── index.html
├── style.css
├── script.js
├── package.json
├── package-lock.json
├── PRD.md
├── HLD.md
└── LLD.md
```

Adjust the source-file names above to match the actual repository structure.
