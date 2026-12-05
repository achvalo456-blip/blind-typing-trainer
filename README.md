# Blind Typing Trainer

A small, free web app that teaches touch typing: typing without looking at the keyboard.

Most typing tools either drill random letters until learners get bored or only measure speed. This project is built around the habit of keeping your eyes on the screen from the very first lesson, and it adapts practice to the keys each learner actually struggles with.

## Features

- Lessons for the home row, top row, bottom row and all letters
- **Weak-keys lesson:** tracks which keys you miss and builds practice rounds around them
- **Blind mode:** hides the on-screen keyboard so you cannot cheat
- Live words per minute, accuracy and error count
- Progress saved in your browser (localStorage), with no account and no server
- Plain HTML, CSS and JavaScript, with no build step and no dependencies

## Run it

Open `index.html` in any modern browser. That is all.

To serve it locally instead:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project layout

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Styling |
| `app.js` | Lesson engine, keyboard, stats and weak-key tracking |

## Roadmap

- [ ] Numbers, capitals and punctuation lessons
- [ ] Real words and short sentences
- [ ] Progress chart over time
- [ ] Other keyboard layouts (AZERTY, QWERTZ)
- [ ] Reset-progress button
- [ ] Translations

## Contributing

Issues and pull requests are welcome. If you are learning to type and something feels confusing or boring, please open an issue and describe what you ran into. That feedback shapes the lessons.

## License

MIT. See [LICENSE](LICENSE).
