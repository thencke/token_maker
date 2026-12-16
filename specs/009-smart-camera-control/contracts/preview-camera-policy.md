# Contract: TokenPreview camera policy

## Props

| Prop | Type | Role |
|------|------|------|
| `design` | `TokenDesign` | Colors, announced size; not a camera reset trigger by itself |
| `viewFace` | `FaceSide` | Face whose default framing applies on change |
| `base` / `detail` | `BufferGeometry \| null` | Mesh updates only |
| `preparing` | `boolean` | Loading overlay |

Caller passes `viewFace = design.mirror ? 'principal' : design.activeFace`.

## Reset policy

| Event | Camera |
|-------|--------|
| Mount / first ready geometry | Apply `defaultCameraPose(viewFace)` |
| `viewFace` changes | Apply `defaultCameraPose(newFace)` via `camera.position`, `camera.up`, `controls.target`, then `controls.update()` |
| `base` / `detail` / color changes | Update meshes/materials only; leave camera and controls as-is |
| User orbits / zooms | Session viewpoint; kept until `viewFace` changes |
| Click already-active face button | No `viewFace` change → no reset |

## Scene lifecycle

- Create renderer, scene, lights, camera, `OrbitControls` once per mount (while the canvas host exists).
- Do not dispose/recreate camera or controls when solids or colors change.
- Dispose renderer, controls, and animation loop on unmount.

## Interaction

- `OrbitControls` remain enabled (`enablePan = false` as today).
- Copy under the preview title stays: arraste para girar · role para aproximar.
