# FlowRate Currency Converter

FlowRate is a simple, modern currency converter built with HTML, CSS, JavaScript, and Vite. It provides a clean UI, live exchange-rate conversion, country flags in the selector, and a recent conversion history.

## Features

- Live currency conversion
- Modern responsive UI
- Country flags in the currency dropdowns
- Swap currencies button
- Recent conversion history
- Cached fallback rate support if live data is unavailable

## Tech Stack

- Vite
- Vanilla JavaScript
- HTML5
- CSS3

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Start the development server

```bash
npm run dev
```

Vite will open the app in your browser, usually at `http://localhost:5173`.

### 3. Build for production

```bash
npm run build
```

### 4. Preview the production build

```bash
npm run preview
```

## Project Structure

- `index.html` - Main page markup
- `script.js` - Currency conversion logic and UI behavior
- `style.css` - App styling
- `vite.config.js` - Vite configuration
- `package.json` - Project scripts and dependencies

## Notes

- The app uses live exchange-rate data when available.
- If the live request fails, the app can show the last cached rate.
- Keep the project running through Vite for the best development experience.
