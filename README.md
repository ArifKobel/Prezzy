<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/brand/prezzy-wordmark-light.png">
    <img src="apps/web/public/brand/prezzy-wordmark.png" alt="Prezzy" width="260">
  </picture>
</p>

<h3 align="center">Presentations your audience takes part in.</h3>

<p align="center">
  Build a deck, put a QR code on the screen, and the whole room votes, guesses and answers from their phones. Live, with no app and no account.
</p>

<p align="center">
  <a href="https://prezzy.kobel.click"><b>Try the live demo</b></a>
  ·
  <a href="#run-it-yourself">Run it yourself</a>
  ·
  <a href="docs/ARCHITECTURE.md">How it works</a>
</p>

<p align="center">
  <a href="https://github.com/ArifKobel/Prezzy/actions/workflows/ci.yml"><img src="https://github.com/ArifKobel/Prezzy/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
</p>

![The Prezzy slide editor](.github/screenshot-editor.jpg)

## Stop presenting at people

Most slides are a one-way street. Prezzy turns a talk into a conversation: ask a question, watch the answers arrive on the big screen, and let the room see what it thinks.

- **Join in seconds.** The audience scans a QR code or types a short code. Nothing to install, no sign-up.
- **Polls, quizzes and word clouds.** Add a question like any other slide. Voting, timer and results are set up for you.
- **A leaderboard people care about.** Quiz answers score by speed, so the room stays awake until the last slide.
- **One deck, no tool switching.** Your slides and your audience questions live in the same presentation.

![Presenter mode on a voting slide with the join code and timer](.github/screenshot-present.jpg)

## An editor that stays out of your way

- **Drag, drop, done.** Text, images, shapes, videos and web embeds on a free canvas, with layouts you can swap at any time without losing content.
- **One bar that follows you.** Select something and the right options appear. No property panels to dig through.
- **Good design by default.** Pick a template, a color palette and a font pairing as cards. Hex codes only if you want them.
- **Build it together.** Edit the same deck with your team in real time and see each other's cursors and selections.
- **See the whole story.** The flow view lays the deck out left to right, including how each question moves from asking to voting to results.

## Present with confidence

- Fullscreen slides with live answer counts while people vote
- Voting closes and the deck moves on by itself when the timer runs out
- A join code and QR code you can drop on any slide
- Countdown, leaderboard and answer counter as ready-made elements

## Let your AI build the deck

Prezzy speaks [MCP](https://modelcontextprotocol.io). Connect Claude or any other MCP client, describe the talk you need, and it creates slides, adds questions and checks its own work against real slide previews, in the same deck you have open in the editor.

## Run it yourself

Prezzy is open source and self-hostable. You need Node, pnpm and Docker.

```bash
pnpm install
pnpm run db:up      # starts Postgres
pnpm run db:push    # creates the tables
pnpm run dev        # web on :3000, api on :3001
```

- [Development guide](docs/DEVELOPMENT.md): environment, scripts and tests
- [Architecture](docs/ARCHITECTURE.md): stack, real-time editing, questions, elements and the MCP endpoint
- [Deployment](DEPLOY.md): Docker images and hosting
- [Contributing](CONTRIBUTING.md): workflow and commit convention

## License

[MIT](LICENSE)
