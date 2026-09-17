# High-Level Design (HLD)

## Project: Nokia Snake Game — Hand Gesture Controlled

### 1. System Overview
The application is a client-side web game. The browser renders the game on an HTML Canvas while JavaScript manages game state, movement, collision detection, scoring, and user input. A camera stream is processed by MediaPipe to detect hand landmarks for gesture-based direction control.

### 2. Architecture

```text
                ┌─────────────────────┐
                │       Browser       │
                └──────────┬──────────┘
                           │
             ┌─────────────┴─────────────┐
             │                           │
      ┌──────▼──────┐             ┌──────▼──────┐
      │ Game Engine │             │ Camera Input │
      └──────┬──────┘             └──────┬──────┘
             │                           │
   ┌─────────┼──────────┐         ┌──────▼────────┐
   │         │          │         │    MediaPipe  │
   │         │          │         │ Hand Detection│
   │         │          │         └──────┬────────┘
   │         │          │                │
   ▼         ▼          ▼                ▼
 Snake     Food       Collision     Gesture Direction
   │         │          │                │
   └─────────┴──────────┴────────────────┘
                           │
                    ┌──────▼──────┐
                    │   Canvas    │
                    │   Rendering │
                    └─────────────┘
```

### 3. Major Components

#### 3.1 Game Engine
Responsible for:
- Starting and restarting the game.
- Updating the snake position.
- Managing game state.
- Running the game loop.
- Updating the score.

#### 3.2 Snake Manager
Responsible for:
- Maintaining snake body segments.
- Moving the snake.
- Growing the snake after food is eaten.
- Tracking the current direction.

#### 3.3 Food Manager
Responsible for:
- Generating food positions.
- Ensuring food appears inside the game board.
- Regenerating food after it is consumed.

#### 3.4 Collision Manager
Responsible for:
- Wall collision.
- Self-collision.
- Food collision.

#### 3.5 Input Manager
Responsible for:
- Keyboard input.
- Gesture input.
- Converting input into valid directions.
- Preventing immediate reverse movement.

#### 3.6 Gesture Detection
Responsible for:
- Accessing camera frames.
- Passing frames to MediaPipe.
- Reading hand landmarks.
- Calculating finger/hand movement.
- Producing a direction such as UP, DOWN, LEFT, or RIGHT.

#### 3.7 Renderer
Responsible for:
- Drawing the board.
- Drawing the snake.
- Drawing food.
- Updating score/game-over UI.

### 4. Data Flow

```text
Camera
  ↓
Video Frame
  ↓
MediaPipe Hand Landmarks
  ↓
Finger/Hand Position
  ↓
Direction Calculation
  ↓
Input Manager
  ↓
Game State
  ↓
Snake Movement
  ↓
Collision Check
  ↓
Canvas Rendering
```

Keyboard input follows a similar path:

```text
Keyboard Event
      ↓
Input Manager
      ↓
Direction
      ↓
Game State
      ↓
Snake Movement
```

### 5. State Management
The game maintains state such as:
- Snake body coordinates.
- Current direction.
- Next requested direction.
- Food coordinates.
- Score.
- Game-over status.
- Camera/gesture-control status.

### 6. Deployment
The application is a static frontend and can be deployed using services such as Vercel, Netlify, or GitHub Pages.

### 7. Security and Privacy
- Camera access should be requested only when gesture control is used.
- Camera processing can remain in the browser.
- No camera frames need to be uploaded to a server for the core game.
