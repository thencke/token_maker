# Quickstart: Controle inteligente da câmera

## Prerequisites

- Node.js with project dependencies installed (`npm install`)
- Dev server: `npm run dev`

## Unit checks

```sh
npm test -- tests/maker/camera-pose.test.ts
```

Expect:

- `defaultCameraPose('principal')` has `position.z > target.z` and `up = (0,1,0)`
- `defaultCameraPose('opposite')` has `position.z < target.z` and the same distance as principal

## Manual / e2e validation

```sh
npm run test:e2e -- tests/e2e/smart-camera.spec.ts
```

Or manually:

1. Open the maker. Confirm the token shows the principal face from above.
2. Orbit to a clear side angle. Change thickness (`#token-thickness`). Confirm the angle does not jump back to top-down.
3. Click **Face oposta**. Confirm the camera shows the opposite face from above (looking from −Z).
4. Orbit again. Change a content field. Confirm the angle is preserved.
5. Click **Face principal**. Confirm top-down principal again.
6. Click **Face principal** once more while already selected. Confirm no camera jump.

## Contracts

- [camera-pose.md](contracts/camera-pose.md)
- [preview-camera-policy.md](contracts/preview-camera-policy.md)
