# Clay Cottage engineering handoff

## Start here

Use Node 20.19.2 or compatible. Run `npm ci` and `npm run dev -- --port 5173`. Keep the origin and port stable to see previous local saves. Open http://localhost:5173. No backend or credentials are required.

| Command | What it verifies |
| --- | --- |
| `npm test` | Strict TypeScript and unit tests for collisions, model geometry and finish slots |
| `npm run build` | Type checks and builds the production bundle in dist |
| `npm run test:browser` | With the server running and Google Chrome installed, runs the Playwright scripts in tests/browser/run.cjs |
| `node tests/browser/mount-test.cjs` | Exercises mounted items, height, wall paint, fabric selection, reload and plan switching |

Tests use isolated browser contexts. Screenshots go in ignored test-results. Some browser scripts log visual checks without pixel assertions. Review screenshots after visual changes. Historical images in docs/previews are references only.

## Architecture and rationale

The original prototype kept controls, geometry, storage and browser scripts together at the root. The React migration replaced those files. There is one app entry point and no legacy JavaScript editor to maintain.

| Path | Responsibility |
| --- | --- |
| src/main.tsx | React root, editor lifetime, selected item, current style, notices and browser download |
| src/types.ts | Shared plan, piece, mount, selection, callbacks and editor contracts |
| src/editor.ts | Wires viewport, room, cutaway, lights, ceiling and furniture into the editor API |
| src/ui | React interface. Toolbar owns panels, Library owns hover and drag gestures, Inspector owns selection controls, Shortcuts handles key bindings, LayoutPicker draws SVG plans |
| src/styles | Feature styles imported through style.css and LayoutPicker |
| src/core | Storage transactions, migration and validation, undo history, shared footprint math and collision queries |
| src/scene | Three.js renderer, scene objects, camera, lighting, layout builders, placement and selection |
| src/furniture | Catalog, procedural primitives, original and alternate models, part finishes and material behavior |
| public | Self-hosted Nunito variable font and license |
| tests/unit, tests/browser | Geometry checks and Chrome workflows |

React owns controls and their state. Direct Three.js owns WebGL resources, OrbitControls, raycasting and mesh transforms. This keeps high-frequency pointer movement out of the React render cycle for floor edits and preserves the existing geometry and collision system. The viewport redraws only when invalidated. Dispose the viewport and thumbnail renderer on unmount. UI components should call the typed editor API. Core geometry and storage should never query UI elements.

The former engine.js overloaded scene setup, storage, camera controls and every editing operation. The new furnitureEditor coordinates records and scene objects. Keep their array indices synchronized. Style changes refresh the scene without committing furniture. Actual edits use history and save. Structural edits still recreate all movable pieces. Profile crowded rooms before optimizing this further.

## Working with the editor

- The library shows eight illustrated categories. Hover, click or tap a category to open its adjacent drawer. The pointer bridge and delayed close let users travel into the drawer. A six-pixel drag threshold separates click-to-add from floor or wall placement. Hover lifts only the thumbnail, leaving the hit area still.
- Each of 29 families has three choices. Classic retains the original geometry, including style-specific builds. Two alternate models are registered in variants.ts. Add stable IDs to catalog.ts, category membership and builders. Preserve the variant order because it is persisted. UI thumbnails and placed models share the same factory.
- Set mesh userData.finish for separately editable pieces. finishes.ts groups materials by semantic part and reapplies matching saved colors on swaps. Overrides for missing keys remain available when switching back. A model change preserves transforms. Reset colors clears overrides. Linen, velvet and leather adjust surface roughness for upholstered seating independently of room styles. Chrome keeps its metal response. Materials approximate appearance without textile simulation or live mirror reflections.
- Press ? for shortcuts. Editing follows [Tinkercad](https://images.tinkercad.com/jl5ii4oqrdmc/24W19aTK6wTT0YydFO3xZd/ffda269b296a25b9ce3b8a19e65bf571/Tinkercad_keyboard_shortcuts_1_up.pdf) conventions for movement, duplicate and undo. Camera keys adapt [Blender](https://docs.blender.org/manual/en/4.5/editors/3dview/navigate/navigation.html). N cycles items, M cycles models, arrow keys move, brackets rotate. Native form controls retain keyboard focus.
- The shield toggles collision checks. The eye controls near-wall opacity and paint. The sun controls daylight and portable lamps. Layers controls height, roof visibility and up to ten individual downlights. Blackout removes daylight and environment illumination. Lamps and luminous decorative details remain. PNG export captures the active orthographic camera with the selection ring hidden.

## Layout and geometry invariants

- Metres, positive Y up, XZ floor, angles in radians. Plan vertices are ordered with positive Z downward in the preview. The convex edge normals in core/footprint.ts drive side lookup, placement, cutaway and ceiling checks. Non-convex imports would need different containment and projection logic.
- The default plan is Clay Cottage. Corner lounge, Loft bedroom and Open studio retain IDs wedge, peak and studio for saved data. LayoutPicker shows footprints, measurements, openings, partition and starter furniture. It does not track subsequent edits. The default apartment is built in home.ts. The other builders and all seeding tuples live in layouts.ts.
- Wall groups carry userData.inward, plaster meshes use independent materials and userData.plaster. Cutaway replaces camera-facing walls with ghost planes, 8 percent opacity initially. At 100 percent all walls remain solid. wallDetails.ts counters parent scaling on fixed props. Ceiling changes reframe the camera.
- Wall furniture lives outside scaled wall groups. Each mount stores wall index, along-wall offset and center height. mounts.ts resolves these against the interior edge normal. Dragging raycasts onto the mounting plane. Inspector controls reassign the wall or adjust either distance. Visible placement clamps to available height and width. Window and door exclusion zones are not modeled. Dedicated framed prints, shelves and mirrors can mount. Arbitrary floor furniture cannot.
- Collision tests use oriented bounds first, then triangle BVHs and a containment check. Slight inset allows flush contact. Rugs are exempt. Furniture can slide along obstacles and under tables. A 5 cm search grid is only used for automatic free placement. The earlier unconditional scale-down bypass now applies only to an item already overlapping. This is sampled placement, not continuous physics. Static fixtures and wall openings are outside the collision set. Rebuild cached bounds if child geometry changes.
- The eight themes change palettes, floors, architectural details, lighting and some models. Keep theme indices stable and update selector order, colors, floor repeat and lighting presets together. Soft Clay, Kyoto House, Brick Loft, Sugar Pop, Neon City, Cream, Norwegian and Bauhaus are currently available.

## Persistence and independent review

Furniture uses localStorage key clay-cottage-v1 plus a hyphen and the plan ID for alternate layouts. Each piece stores type, x, z, angle, color, scale and optional custom, variant, colors, fabric and mount fields. Ceiling state uses the -ceiling suffix and per-wall colors use -paint. The -art-v1 marker prevents intentionally deleted original prints from reappearing after migration. The one-time migration seeds editable prints for old layouts. Never repurpose catalog IDs or reorder wall edges without migrating saved references.

The independent review reproduced silent overwrite between two same-layout tabs and damage to invalid saves. core/storage.ts compares against the last observed raw snapshot before writing, skips identical saves and pauses the affected writer when the snapshot differs or fails validation. A visible warning means edits in that tab may exist only in memory. Preserve work before reloading. This is optimistic protection with no atomic cross-tab merge or cloud backup. Global preferences still use localStorage directly.

History keeps up to 80 furniture states in memory. Ceiling, wall paint, camera and global preferences are separate from furniture undo. Lighting sliders and camera position reset on reload. General model import, video reconstruction, first-person navigation and offline photorealistic rendering remain future features.
