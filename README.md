# Unit Testing Playground

An interactive, browser-based unit testing playground built with React and Vite. It simulates a VS Code-like environment where you can write JavaScript functions and run tests against them — all in the browser.

<img width="2314" height="1444" alt="image" src="https://github.com/user-attachments/assets/bbe00221-9cc5-432d-8a4b-e033d5ce56cc" />


## Features

- VS Code-inspired UI with activity bar, file explorer, tabs, and editor
- Live syntax highlighting in the code editor
- In-browser test runner that mirrors the Vitest test suite
- Interactive terminal — run `npm test`, call functions directly, or `clear`
- Editable `intro.js` with a read-only `intro.test.js` for reference
- Responsive navbar with a hamburger menu on mobile
- Keyboard shortcut `Ctrl + B` to toggle the file explorer panel

## Tech Stack

- [React 19](https://react.dev)
- [Vite 8](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- [Vitest](https://vitest.dev) — for the actual test suite
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) — for component tests
- [react-icons](https://react-icons.github.io/react-icons/)

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Testing

The project has two layers of tests:

### 1. In-browser test runner

Open the app and use the terminal panel at the bottom:

```
npm test          # run all tests
max(2, 1)         # call a function directly
fizzBuzz(15)      # evaluate an expression
clear             # clear the terminal
```

### 2. Vitest (actual test suite)

```bash
npm test
```

Test files are located in `src/Tests/`. The suite covers three functions in `src/intro.js`:

| Function | Description |
|---|---|
| `max(a, b)` | Returns the larger of two numbers |
| `fizzBuzz(n)` | Returns `"Fizz"`, `"Buzz"`, `"FizzBuzz"`, or the number as a string |
| `calculateAverage(arr)` | Returns the average of an array, or `NaN` for empty arrays |

## Project Structure

```
src/
├── components/
│   ├── Layout.jsx       # Main VS Code-like UI (editor, terminal, explorer)
│   └── Navbar.tsx       # Top navigation bar
├── Tests/
│   ├── intro.test.js    # Unit tests for intro.js functions
│   ├── Layout.test.jsx  # Component tests for Layout
│   ├── Navbar.test.jsx  # Component tests for Navbar
│   └── setup.js         # Test setup (jest-dom matchers)
├── intro.js             # Functions to implement/test
├── App.jsx
└── main.jsx
```

## Linting

```bash
npm run lint
```
