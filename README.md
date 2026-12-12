# Halden Landing 3D

A scroll-driven 3D landing page for a fictional ceramic pour-over coffee set. A 3D dripper and carafe are drawn with Three.js. As you scroll, the pieces separate, the camera moves to each one, and the set comes back together. You can also switch between four glaze colors.

Built with React, Vite and Three.js.

## Features

- Scroll-controlled 3D animation (camera, rotation, parts separating)
- Four glaze colors that change the 3D model
- Light and dark mode, following the system setting
- Responsive layout for desktop and mobile
- Respects the "reduce motion" system setting

## Requirements

- [Node.js](https://nodejs.org/) 20.19 or newer (22.12+ also works)
- npm (comes with Node.js)
- A browser with WebGL support (any current Chrome, Edge, Firefox or Safari)

Check your versions:

```bash
node -v
npm -v
```

## Run it locally

1. Open a terminal in the project folder.

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the address shown in the terminal, usually `http://localhost:5173`.

Scroll down the page to see the 3D animation.

## Build for production

```bash
npm run build
```

The output goes to the `dist` folder. To preview that build locally:

```bash
npm run preview
```

### About the chunk size warning

The build may print `Some chunks are larger than 500 kB after minification`. This is a warning, not an error. Three.js is a large library, and the build still succeeds. To hide the warning, add this to `vite.config.js`:

```js
build: {
  chunkSizeWarningLimit: 1000,
},
```

## Project structure

```
Halden-Landing-3D/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx
    ├── App.jsx              # renders <HaldenLanding />
    └── HaldenLanding.jsx    # the page: 3D scene, scroll logic, text, styles
```

## Customize it

- **Text and sections:** edit the JSX inside `HaldenLanding.jsx`.
- **Glaze colors:** edit the `GLAZES` array at the top of the file.
- **Animation:** edit the `KF` object. Each array holds one value per section (explode amount, rotation, camera distance, background color), and the page blends between them as you scroll.
- **Styles:** the CSS is the `css` string at the bottom of `HaldenLanding.jsx`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `npm` is not recognized | Install Node.js, then reopen the terminal. |
| Blank page | Open the browser console (F12) and check for errors. Make sure WebGL is enabled in the browser. |
| Port already in use | Vite picks the next free port automatically. Use the address it prints. |
| Wrong Node version error | Update Node.js to 20.19 or newer. |
| Install errors after switching Node versions | Delete `node_modules` and `package-lock.json`, then run `npm install` again. |

## Tech

- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [Three.js](https://threejs.org/)
