import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function ProjectScene() {
  const host = useRef(null)

  useEffect(() => {
    const element = host.current
    // The heading and cards remain usable if the browser cannot create a WebGL context.
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return
    }

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30)
    camera.position.set(4, 5, 8)
    camera.lookAt(0, 0.55, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.shadowMap.enabled = true
    element.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xffffff, 0x4c537e, 2))
    const light = new THREE.DirectionalLight(0xfff5df, 3)
    light.position.set(3, 6, 2)
    light.castShadow = true
    light.shadow.mapSize.set(512, 512)
    light.shadow.normalBias = 0.025
    scene.add(light)

    const tiles = new THREE.Group()
    const geometry = new THREE.BoxGeometry(2.45, 0.24, 1.65)
    for (const [index, color] of [0x3e5782, 0x657ed6, 0xbfe9db].entries()) {
      const tile = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.65 }))
      tile.position.set(0, 0.34 * index + 0.16, 0)
      tile.rotation.y = index * 0.24 - 0.3
      tile.castShadow = true
      tile.receiveShadow = true
      tiles.add(tile)
    }
    scene.add(tiles)

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.ShadowMaterial({ opacity: 0.28 }))
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    scene.add(floor)

    // Render only on resize. This decoration does not need a frame loop.
    const draw = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (!width || !height || renderer.getContext().isContextLost()) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      renderer.render(scene, camera)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(element)
    draw()

    return () => {
      // Route changes must release the GPU resources attached to this canvas.
      observer.disconnect()
      geometry.dispose()
      for (const tile of tiles.children) tile.material.dispose()
      floor.geometry.dispose()
      floor.material.dispose()
      light.shadow.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div ref={host} aria-hidden="true" className="project-scene" />
}
