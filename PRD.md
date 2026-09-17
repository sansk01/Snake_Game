# Product Requirements Document (PRD)

## Project: Nokia Snake Game — Hand Gesture Controlled

### 1. Product Overview
A browser-based recreation of the classic Nokia Snake game. The player controls the snake using hand/finger gestures captured through the device camera. The game runs in the browser using HTML Canvas and JavaScript, with MediaPipe used for hand landmark detection.

### 2. Problem Statement
Traditional Snake games use a keyboard or touch controls. This project makes the game more interactive by allowing the player to control the snake through natural hand gestures.

### 3. Goals
- Build a playable Snake game in the browser.
- Provide smooth keyboard/game controls.
- Add camera-based hand gesture control.
- Detect the player's finger/hand direction using MediaPipe.
- Keep the game simple, responsive, and easy to understand.
- Prevent invalid movement and game-breaking states.

### 4. Target Users
- Students learning frontend development.
- Users who want to try an interactive browser game.
- Players interested in gesture-controlled interfaces.

### 5. Functional Requirements

#### FR1 — Start Game
The system should allow the player to start a new game.

#### FR2 — Snake Movement
The snake should continuously move in the current direction.

#### FR3 — Direction Control
The player should be able to change direction using keyboard input and/or detected hand movement.

#### FR4 — Food
Food should appear at valid positions on the game board.

#### FR5 — Eating Food
When the snake reaches the food:
- The score increases.
- The snake grows.
- New food is generated.

#### FR6 — Collision Detection
The game should detect:
- Collision with the wall.
- Collision with the snake's own body.

#### FR7 — Game Over
The game should stop when a game-over collision occurs and show the final score.

#### FR8 — Restart
The player should be able to restart the game.

#### FR9 — Gesture Control
The camera should capture the user's hand and MediaPipe should provide hand landmarks used to determine movement direction.

### 6. Non-Functional Requirements
- The game should run in a modern browser.
- Controls should feel responsive.
- The animation loop should remain smooth.
- Camera processing should not unnecessarily block the game.
- Code should be modular and readable.
- The application should work without a backend.

### 7. Technology Stack
- HTML5
- CSS3
- JavaScript
- HTML Canvas API
- MediaPipe Tasks Vision / Hand Landmarker
- Vite
- Git and GitHub

### 8. User Flow
1. Open the game.
2. Start the game.
3. Choose keyboard or gesture-based control.
4. Snake moves continuously.
5. Player changes direction.
6. Player collects food and grows.
7. Score increases.
8. Game ends after a collision.
9. Player restarts the game.

### 9. Future Enhancements
- Difficulty levels.
- High-score storage.
- Mobile-friendly controls.
- Sound effects.
- Pause/resume.
- Multiple gesture modes.
- Leaderboard.
- Themes and skins.

### 10. Success Criteria
The project is successful when a user can open the application, control the snake, collect food, see the score increase, experience collision/game-over behavior, and restart the game. Gesture control should correctly translate detected hand movement into valid snake directions.
