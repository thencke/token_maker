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
import { announcedHeight, type FaceSide, type TokenDesign } from '../../domain/token-design'
import { defaultCameraPose, type CameraPose } from './camera-pose'

interface TokenPreviewProps {
  design: TokenDesign
  viewFace: FaceSide
  base: BufferGeometry | null
  detail: BufferGeometry | null
  preparing: boolean
}

type PreviewScene = {
  scene: Scene
  camera: PerspectiveCamera
  controls: OrbitControls
  renderer: WebGLRenderer
  baseMesh: Mesh | null
  detailMesh: Mesh | null
}

function applyPose(camera: PerspectiveCamera, controls: OrbitControls, pose: CameraPose) {
  camera.up.set(pose.up.x, pose.up.y, pose.up.z)
  camera.position.set(pose.position.x, pose.position.y, pose.position.z)
  controls.target.set(pose.target.x, pose.target.y, pose.target.z)
  controls.update()
}

function disposeMesh(mesh: Mesh | null) {
  if (!mesh) return
  const material = mesh.material
  if (Array.isArray(material)) {
    for (const entry of material) entry.dispose()
  } else {
    material.dispose()
  }
}

function syncMeshes(
  preview: PreviewScene,
  base: BufferGeometry | null,
  detail: BufferGeometry | null,
  baseColor: string,
  detailColor: string,
) {
  if (preview.baseMesh) {
    preview.scene.remove(preview.baseMesh)
    disposeMesh(preview.baseMesh)
    preview.baseMesh = null
  }
  if (preview.detailMesh) {
    preview.scene.remove(preview.detailMesh)
    disposeMesh(preview.detailMesh)
    preview.detailMesh = null
  }
  if (!base) return

  const baseMesh = new Mesh(base, new MeshStandardMaterial({ color: baseColor, roughness: 0.55 }))
  preview.scene.add(baseMesh)
  preview.baseMesh = baseMesh

  if (detail && detail.getAttribute('position')?.count) {
    const detailMesh = new Mesh(detail, new MeshStandardMaterial({ color: detailColor, roughness: 0.4 }))
    preview.scene.add(detailMesh)
    preview.detailMesh = detailMesh
  }
}

export function TokenPreview({ design, viewFace, base, detail, preparing }: TokenPreviewProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<PreviewScene | null>(null)
  const viewFaceRef = useRef(viewFace)
  const baseRef = useRef(base)
  const detailRef = useRef(detail)
  const baseColorRef = useRef(design.baseColor.hex)
  const detailColorRef = useRef(design.detailColor.hex)
  viewFaceRef.current = viewFace
  baseRef.current = base
  detailRef.current = detail
  baseColorRef.current = design.baseColor.hex
  detailColorRef.current = design.detailColor.hex

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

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

    const preview: PreviewScene = {
      scene,
      camera,
      controls,
      renderer,
      baseMesh: null,
      detailMesh: null,
    }
    previewRef.current = preview
    applyPose(camera, controls, defaultCameraPose(viewFaceRef.current))
    syncMeshes(preview, baseRef.current, detailRef.current, baseColorRef.current, detailColorRef.current)
    mount.dataset.cameraZ = String(camera.position.z)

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
    renderer.setAnimationLoop(() => {
      mount.dataset.cameraZ = String(camera.position.z)
      renderer.render(scene, camera)
    })

    return () => {
      renderer.setAnimationLoop(null)
      observer.disconnect()
      controls.dispose()
      disposeMesh(preview.baseMesh)
      disposeMesh(preview.detailMesh)
      if (preview.baseMesh) scene.remove(preview.baseMesh)
      if (preview.detailMesh) scene.remove(preview.detailMesh)
      renderer.dispose()
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement)
      previewRef.current = null
    }
  }, [])

  useEffect(() => {
    const preview = previewRef.current
    if (!preview) return
    applyPose(preview.camera, preview.controls, defaultCameraPose(viewFace))
    const mount = mountRef.current
    if (mount) mount.dataset.cameraZ = String(preview.camera.position.z)
  }, [viewFace])

  useEffect(() => {
    const preview = previewRef.current
    if (!preview) return
    syncMeshes(preview, base, detail, design.baseColor.hex, design.detailColor.hex)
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
      <div ref={mountRef} className="relative min-h-0 flex-1" data-view-face={viewFace}>
        {preparing && !base ? (
          <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
            Preparando a pré-visualização…
          </div>
        ) : null}
      </div>
    </section>
  )
}
