# Contract: defaultCameraPose

## Purpose

Pure function that returns the default top-down camera framing for a face.

## Signature

```ts
type FaceSide = 'principal' | 'opposite'

type Vec3 = { x: number; y: number; z: number }

type CameraPose = {
  position: Vec3
  target: Vec3
  up: Vec3
}

function defaultCameraPose(face: FaceSide): CameraPose
```

## Behavior

| Face | Position relative to target | Up |
|------|-----------------------------|-----|
| `principal` | Same X/Y as target; greater Z (look from +Z) | `(0, 1, 0)` |
| `opposite` | Same X/Y as target; smaller Z (look from −Z) | `(0, 1, 0)` |

- Distance `|position − target|` is identical for both faces.
- Distance matches the current preview framing scale (view diameter ≈ 96, factor ≈ 1.3).
- Target X and Y are 0. Target Z is near the face plane used today for the principal default (principal ≈ +2; opposite uses the symmetric low-Z target for the bottom face).
- Exhaustive `switch` on `FaceSide` with `never` default.

## Non-goals

- Does not mutate Three.js objects.
- Does not read `TokenDesign` thickness or lift; framing uses the fixed preview constants already in use.
