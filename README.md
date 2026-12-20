# Housify

Housify is a browser-based 3D apartment editor. Arrange furniture, try finishes and lighting, then export a PNG of your favorite view.

![Clay Cottage in the full apartment view, with the furniture library and camera controls](docs/previews/apartment.jpg)

## Walk through Clay Cottage

Open **Entire apartment** beneath the plan picker and choose **Living room** or **Bedroom**. The arrow beside the dividing wall takes you to the adjoining room. If you’re editing furniture, click an empty spot to bring the arrow back.

| Living room and kitchen | Bedroom |
| --- | --- |
| ![Living area with a navigation arrow toward the bedroom](docs/previews/living-room.jpg) | ![Bedroom with a navigation arrow back to the living room](docs/previews/bedroom.jpg) |

Choose **Entire apartment** to see your edits together. All three views share the same furniture and undo history. Room navigation is available in Clay Cottage. The studio and triangular plans each use a single open space.

## Try a design

1. Choose a furniture category on the left. Click a piece to add it or drag it into place.
2. Select the piece to change its model, size, rotation or finishes. Use **Top view** to check spacing.
3. Adjust the lighting and camera, then choose **Render** to download the current view as a PNG.

| Furniture and finishes | Evening lighting |
| --- | --- |
| ![Furniture editing controls in an earlier version of Clay Cottage](docs/previews/inspector.jpg) | ![Clay Cottage illuminated at night](docs/previews/night.png) |

## Run locally

Use Node.js 20.19.2 or a compatible version and npm. No account or backend is required.

```sh
npm ci
npm run dev -- --port 5173
```

Open [localhost:5173](http://localhost:5173). Designs are saved per plan in browser storage. Use the same browser profile, hostname and port to return to a saved design. Clearing site data removes local saves.

## Development

Built with React, TypeScript, Three.js and Vite.

| Command | Purpose |
| --- | --- |
| `npm test` | Check types, collisions and furniture variants |
| `npm run build` | Build the production app in `dist/` |
| `npm run test:browser` | Run the browser regression suite |
| `node tests/browser/rooms-test.cjs` | Exercise room switching, wall arrows and undo |

Browser tests require Google Chrome and the development server running on port 5173. See the [engineering handoff](docs/HANDOFF.md) for architecture and storage details.
