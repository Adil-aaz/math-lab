import { useLayoutEffect, type ReactNode } from 'react'
import { Canvas, useFrame, useThree, type RootState } from '@react-three/fiber'
import { CameraController, type CameraProps } from './CameraController'

type RendererProps = {
  onFailure: () => void
  afterRender: (state: RootState) => void
}

function Renderer({ onFailure, afterRender }: RendererProps) {
  const gl = useThree((state) => state.gl)
  useLayoutEffect(() => {
    const canvas = gl.domElement
    canvas.addEventListener('webglcontextlost', onFailure)
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [gl, onFailure])

  // Исключения внутри кадра не перехватываются границей ошибок React.
  useFrame((state) => {
    try {
      gl.render(state.scene, state.camera)
      afterRender(state)
    } catch {
      onFailure()
    }
  }, 1)
  return null
}
export function SceneCanvas({
  children,
  onFailure,
  afterRender,
  ...camera
}: RendererProps & CameraProps & { children: ReactNode }) {
  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ powerPreference: 'low-power', antialias: true, alpha: true }}
      camera={{ position: [0, 0, 100], near: 0.1, far: 250 }}
    >
      <CameraController {...camera} />
      <Renderer onFailure={onFailure} afterRender={afterRender} />
      {children}
    </Canvas>
  )
}
