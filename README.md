# InfiniteCinemaAI

**An open-source workspace for planning AI-assisted cinematic stories.**

InfiniteCinemaAI is an early-stage, browser-based project that helps creators organize a story universe, character continuity, scene plans, shot ideas, and reusable production prompts.

## Current status

Prototype — version 0.2.0. This release is a client-side planning tool, not an AI video generator.

### Features
- Story bible: title, logline, genre, mood, format, audience, and themes.
- Character bible: roles, age/life stage, appearance, personality, and voice notes.
- Scene planner: location, purpose, action, camera, and lighting.
- Prompt studio: compiles project information into a reusable creative brief.
- Production checklist and local completion indicator.
- Browser local autosave.
- JSON project export and import.
- Responsive layout for phones and desktops.

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Your work is saved in that browser's local storage.
4. Use **Export project** to make a JSON backup before clearing browser data or switching devices.

No build step or package installation is required.

## Privacy and security
This version does not send project data to a server. It does not contain an AI provider integration. Never put secret API keys in `script.js`, `index.html`, or any public repository. A future AI integration must use a secure backend or trusted serverless function and should document data handling clearly.

## Roadmap
- Improve accessibility and form validation.
- Add automated tests and issue templates.
- Add optional secure backend integration.
- Add provider adapters without exposing API secrets.
- Invite community feedback and translations.

## Contributing
Bug reports, accessibility suggestions, documentation improvements, and tested code contributions are welcome. Please open an issue describing the problem or proposed change before starting large changes. Do not claim contributions, downloads, users, or adoption that have not actually happened.

## License
MIT. See [LICENSE](LICENSE).

## Project transparency
The project does not claim any user, download, contributor, or adoption statistics. Metrics should only be added when they can be verified.
