# Neon Drift

A small, polished arcade-dodger built with vanilla HTML, CSS, and JavaScript. Guide a ship through an increasingly dense asteroid field and beat your personal best.

![Neon Drift gameplay cover](assets/neon-drift-cover.png)

## Play locally

No build tools or packages are required. Open `index.html` in a modern browser, or run a static server from this folder:

```powershell
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Controls

- **Keyboard:** Left/Right arrows or `A` / `D`
- **Touch / mouse:** Drag across the playfield
- **Restart:** Click the button or press Space after a run

## Implementation notes

- Canvas rendering with responsive high-DPI support
- Increasing obstacle speed and density over time
- Keyboard, mouse, and touch steering
- Local high-score persistence with `localStorage`
- No dependencies or build step

## License

MIT. See [LICENSE](LICENSE).
