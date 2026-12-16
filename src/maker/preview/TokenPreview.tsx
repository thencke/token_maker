import { useEffect, useRef } from 'react'
import {
  AmbientLight,
  BufferGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { announcedHeight, type TokenDesign } from '../../domain/token-design'

interface TokenPreviewProps {
  design: TokenDesign
  base: BufferGeometry | null
  detail: BufferGeometry | null
  preparing: boolean
}

export function TokenPreview({ design, base, detail, preparing }: TokenPreviewProps) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount || !base) return
    const scene = new Scene()
    scene.background = new Color(0x111721)
    const camera = new PerspectiveCamera(40, 1, 0.1, 500)
    const renderer = new WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    mount.appendChild(renderer.domElement)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    scene.add(new AmbientLight(0xffffff, 0.7))
    const light = new DirectionalLight(0xffffff, 1.4)
    light.position.set(30, 40, 20)
    scene.add(light)
    const baseMesh = new Mesh(base, new MeshStandardMaterial({ color: design.baseColor.hex, roughness: 0.55 }))
    scene.add(baseMesh)
    const detailMesh =
      detail && detail.getAttribute('position')?.count
        ? new Mesh(detail, new MeshStandardMaterial({ color: design.detailColor.hex, roughness: 0.4 }))
        : null
    if (detailMesh) scene.add(detailMesh)
    const viewDiameter = 96
    const targetZ = 2
    camera.up.set(0, 1, 0)
    camera.position.set(0, 0, targetZ + viewDiameter * 1.3)
    controls.target.set(0, 0, targetZ)
    controls.update()

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    renderer.setAnimationLoop(() => renderer.render(scene, camera))
    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      controls.dispose()
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [base, detail, design.baseColor.hex, design.detailColor.hex])

  const height = announcedHeight(design)
  return (
    <section className="flex min-h-0 flex-1 flex-col bg-background">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
        <div>
          <p className="font-semibold">Pré-visualização</p>
          <p className="text-sm text-muted-foreground">Arraste para girar · role para aproximar</p>
        </div>
        <p className="text-sm text-muted-foreground">
          {design.widthMm} × {design.heightMm} × {height} mm
        </p>
      </div>
      <div ref={mountRef} className="relative min-h-0 flex-1">
        {preparing && !base ? (
          <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
            Preparando a pré-visualização…
          </div>
        ) : null}
      </div>
    </section>
  )
}
