# Flappy Bird Game

![version](https://img.shields.io/badge/version-1.0.2-blue)

This project contains a Flappy Bird game developed using the Python programming language and the Pygame game development library. In this project, reflecting the classic and entertaining game mechanics, players control a bird and navigate it through obstacles to see how long they can survive.

## Play now, right now! :grinning:

[https://mehmetemineker.github.io/flappy-bird/](https://mehmetemineker.github.io/flappy-bird/)

## Gameplay

The player's objective is to control the bird, maneuvering it through pipes and earning the highest score possible. Players can make the bird flap upwards by pressing the spacebar on the keyboard. However, precise timing is essential to prevent the bird from falling too quickly. If the bird collides with pipes or the ground, the game ends.

![screen record](gaming.gif)

## How to Play

1. Clone the project files to this repository.
2. Ensure that you have Python 3 and the Pygame library installed on your computer.
3. Navigate to the project directory in your terminal.
4. Start the game by using the command `python3 main.py`.
5. Use the spacebar key on the keyboard to control the bird's upward movement.
6. If the player collides, they can restart the game by pressing the ESC key.

## Live Preview (VS Code) & Web Build

The game also ships as a web build (Vite + Canvas, same sprites/audio/physics) so you can see UI changes instantly while editing and deploy to Vercel.

### Run locally with hot reload

```bash
npm install
npm run dev        # http://localhost:5173
```

Edit anything in `src/` (game code, `style.css`) and the preview updates immediately, with no manual refresh.

**See it inside VS Code**

1. Open the folder in VS Code. The **Dev Server (live preview)** task starts automatically (allow automatic tasks when prompted), or run it via `Terminal > Run Task`.
2. Press `Ctrl/Cmd+Shift+P`, run **Simple Browser: Show**, and enter `http://localhost:5173`. Drag the tab to the side to get a live preview next to your code.
3. Alternatively press `F5` and pick **Live Preview in Chrome / Edge** to launch the preview with debugging attached.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload (port 5173) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally (port 4173) |
| `npm run play:python` | Run the original Pygame version |

### Deploy to Vercel

Push the repo to GitHub and import it at [vercel.com/new](https://vercel.com/new), or run `npx vercel`. `vercel.json` already sets the Vite framework preset, build command (`npm run build`) and output directory (`dist`), so no extra settings are needed.

### Web controls

`Space` flaps, `Esc` restarts after game over. On touch devices, tap to flap and tap after game over to restart.

## Why This Project?

- A great opportunity to enhance your fundamental Python programming skills.
- An engaging and interactive way to dive into game programming.
- A chance to practice game mechanics and using the Pygame library.

## Contributions and Development

If you're interested in contributing to this project, feel free to open a pull request. We welcome suggestions for adding new features, fixing bugs, or improving the overall experience.

## License

This project is licensed under the Apache License 2.0. For more information, please refer to the `LICENSE` file.

---

Challenge yourself to beat your own high score in Flappy Bird and enjoy the fun of this game! If you have any questions or feedback, don't hesitate to reach out.
