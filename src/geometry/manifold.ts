import type { CrossSection, Manifold, ManifoldToplevel } from 'manifold-3d'
import Module from 'manifold-3d'

let kernelPromise: Promise<ManifoldToplevel> | null = null

export function manifoldKernel(): Promise<ManifoldToplevel> {
  kernelPromise ??= Module().then((kernel) => {
    kernel.setup()
    return kernel
  })
  return kernelPromise
}

export function releaseManifold(value: Manifold | CrossSection | null | undefined): void {
  value?.delete()
}
