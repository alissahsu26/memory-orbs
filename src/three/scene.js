import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/Addons.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { memories } from './data.js'

export function createScene({ canvas, controlsRef, onLoaded }) {
  if (!canvas) return

  const getParams = () => controlsRef?.current

  const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
  }

  const PALETTES = {
    current: {
      fog: '#020208',
      background: '#020208',
      ambient: '#ffffff',
      directional: '#ffffff',
      ambientIntensity: 0.5,
      directionalIntensity: 1.5,
      orbBase: '#fffad6',
      orbSecondary: '#fff39b',
      orbThird: '#fffad6',
      floorTint: '#ffffff'
    },
    happy: {
      fog: '#cdeeff',
      background: '#cdeeff',
      ambient: '#fff3d6',
      directional: '#fff6e0',
      ambientIntensity: 1.1,
      directionalIntensity: 2.4,
      orbBase: '#ffd6f2',
      orbSecondary: '#c8f7ff',
      orbThird: '#fff7b0',
      floorTint: '#8de37c',
      skyTop: '#7cc6ff',
      skyBottom: '#ffe9b0'
    }
  }

  // ---------- Islands ----------
  // Each "world" lives at its own spot in the scene. Switching worlds flies
  // the camera from one island to the other instead of just recoloring.
  const WORLD_OFFSET = new THREE.Vector3(60, 0, 0)

  const WORLD_ANCHORS = {
    current: {
      camPos: new THREE.Vector3(4, 6, 13),
      target: new THREE.Vector3(0, 0, 0)
    },
    happy: {
      camPos: WORLD_OFFSET.clone().add(new THREE.Vector3(4, 6, 13)),
      target: WORLD_OFFSET.clone()
    }
  }

  const currentColors = {
    fog: new THREE.Color(PALETTES.current.fog),
    background: new THREE.Color(PALETTES.current.background),
    ambient: new THREE.Color(PALETTES.current.ambient),
    directional: new THREE.Color(PALETTES.current.directional)
  }
  let currentAmbientIntensity = PALETTES.current.ambientIntensity
  let currentDirectionalIntensity = PALETTES.current.directionalIntensity

  const scratchColor = new THREE.Color()

  const scene = new THREE.Scene()
  let animationId

  // Camera
  const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 150)
  camera.position.copy(WORLD_ANCHORS.current.camPos)
  scene.add(camera)

  // Renderer
  const renderer = new THREE.WebGLRenderer({ canvas })
  renderer.setSize(sizes.width, sizes.height)
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  scene.fog = new THREE.FogExp2(PALETTES.current.fog, 0.025)
  renderer.setClearColor(PALETTES.current.background, 1)

  // Controls
  const orbitControls = new OrbitControls(camera, renderer.domElement)
  orbitControls.enableDamping = true
  orbitControls.target.copy(WORLD_ANCHORS.current.target)

  // Loading manager
  const loadingManager = new THREE.LoadingManager()

  loadingManager.onLoad = () => {
    console.log('All assets loaded')
    if (onLoaded) onLoaded()
  }

  const textureLoader = new THREE.TextureLoader(loadingManager)
  const gltfLoader = new GLTFLoader(loadingManager)

  // ---------- Textures / Floor ----------
  const floorAlpha = textureLoader.load('/textures/floor/alpha.jpg')
  const floorColorTexture = textureLoader.load(
    '/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_diff_1k.jpg'
  )
  const floorARMTexture = textureLoader.load(
    '/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_arm_1k.jpg'
  )
  const floorNormalTexture = textureLoader.load(
    '/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_nor_gl_1k.png'
  )
  const floorDisplacementTexture = textureLoader.load(
    '/textures/floor/coast_sand_rocks_02_1k/coast_sand_rocks_02_disp_1k.png'
  )

  floorColorTexture.colorSpace = THREE.SRGBColorSpace

  for (const tex of [floorColorTexture, floorARMTexture, floorNormalTexture, floorDisplacementTexture]) {
    tex.repeat.set(8, 8)
    tex.wrapS = THREE.RepeatWrapping
    tex.wrapT = THREE.RepeatWrapping
  }

  // ---------- TV screen face material (shared between islands) ----------
  const tvFaceMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#004cff'),
    emissive: new THREE.Color('#004cff'),
    emissiveIntensity: 0.5
  })

  const orbShape = new THREE.SphereGeometry(0.5, 32, 32)

  // ---------- Happy-world decoration helpers ----------
  function createSkyGradientTexture(topColor, bottomColor) {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 256

    const ctx = canvas.getContext('2d')
    const gradient = ctx.createLinearGradient(0, 0, 0, 256)
    gradient.addColorStop(0, topColor)
    gradient.addColorStop(1, bottomColor)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 1, 256)

    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    return texture
  }

  function createCloud() {
    const cloud = new THREE.Group()

    const material = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#ffffff',
      emissiveIntensity: 0.4,
      roughness: 1
    })

    const puffCount = 3 + Math.floor(Math.random() * 3)
    for (let i = 0; i < puffCount; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.6 + Math.random() * 0.5, 12, 12), material)
      puff.position.set((Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 1.2)
      cloud.add(puff)
    }

    return cloud
  }

  function createSun() {
    const sun = new THREE.Group()

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 32, 32),
      new THREE.MeshBasicMaterial({ color: '#fff6b0', fog: false })
    )
    sun.add(core)

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 32, 32),
      new THREE.MeshBasicMaterial({
        color: '#ffe98a',
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      })
    )
    halo.scale.setScalar(1.8)
    sun.add(halo)

    const sunLight = new THREE.PointLight('#fff6c8', 10, 120)
    sun.add(sunLight)

    return sun
  }

  function createTree(leafColor) {
    const tree = new THREE.Group()

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.15, 0.2, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: '#caa472' })
    )
    trunk.position.y = 0.6
    trunk.castShadow = true
    tree.add(trunk)

    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 1.6, 8),
      new THREE.MeshStandardMaterial({ color: leafColor, emissive: leafColor, emissiveIntensity: 0.15 })
    )
    leaves.position.y = 1.7
    leaves.castShadow = true
    tree.add(leaves)

    return tree
  }

  function createLollipop(color) {
    const lollipop = new THREE.Group()

    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: '#ffffff' })
    )
    stick.position.y = 0.6
    lollipop.add(stick)

    const candy = new THREE.Mesh(
      new THREE.TorusGeometry(0.4, 0.15, 16, 32),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3 })
    )
    candy.position.y = 1.4
    lollipop.add(candy)

    return lollipop
  }

  function createSparkles(color) {
    const count = 6
    const positions = new Float32Array(count * 3)

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI
      const r = 0.75 + Math.random() * 0.35

      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

    const material = new THREE.PointsMaterial({
      color,
      size: 0.12,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    })

    return new THREE.Points(geometry, material)
  }

  // ---------- Build an island (floor + orbs + TV face) ----------
  function buildWorld(offset, palette, isHappy = false) {
    const group = new THREE.Group()
    group.position.copy(offset)
    scene.add(group)

    const floorMaterial = isHappy
      ? new THREE.MeshStandardMaterial({
          color: palette.floorTint,
          roughness: 0.85
        })
      : new THREE.MeshStandardMaterial({
          alphaMap: floorAlpha,
          map: floorColorTexture,
          transparent: true,
          roughnessMap: floorARMTexture,
          normalMap: floorNormalTexture,
          displacementMap: floorDisplacementTexture,
          displacementScale: 0.3,
          color: new THREE.Color(palette.floorTint)
        })

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20, isHappy ? 1 : 100, isHappy ? 1 : 100),
      floorMaterial
    )
    floor.rotation.x = -Math.PI * 0.5
    floor.receiveShadow = true
    group.add(floor)

    const tvFace = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.7), tvFaceMaterial)
    tvFace.position.set(0.7, 1.6, 2.141)
    group.add(tvFace)

    const orbGroup = new THREE.Group()
    group.add(orbGroup)

    for (const key in memories) {
      const { name, color, video } = memories[key]

      const material = new THREE.MeshStandardMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.9,
        metalness: 1,
        roughness: 0.5,
        emissive: new THREE.Color(palette.orbBase),
        emissiveIntensity: 0.3,
        depthWrite: false,
      })

      const orb = new THREE.Mesh(orbShape, material)

      orb.userData = {
        name,
        color,
        video,
        radius: 5 + Math.random() * 1.5,
        angle: Math.random() * Math.PI * 2,
        speed: 0.2 + Math.random() * 0.8,
        floatSpeed: 0.5 + Math.random(),
        floatHeight: 0.2 + Math.random() * 0.3,
        baseY: 2,
        phase: Math.random() * Math.PI * 2,
        isHovered: false,
        rainbow: isHappy,
        glow: null,
        glowOuter: null,
        lightGlow: null,
        sparkles: null
      }

      const glow = new THREE.Mesh(
        orbShape,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(palette.orbSecondary),
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
      glow.scale.set(1.25, 1.25, 1.25)
      orb.add(glow)

      const glowOuter = new THREE.Mesh(
        orbShape,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(palette.orbThird),
          transparent: true,
          opacity: 0.1,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      )
      glowOuter.scale.set(1.7, 1.7, 1.7)
      orb.add(glowOuter)

      const lightGlow = new THREE.PointLight(palette.orbBase, 6)
      orb.add(lightGlow)

      orb.userData.glow = glow
      orb.userData.glowOuter = glowOuter
      orb.userData.lightGlow = lightGlow

      orb.renderOrder = 1
      glow.renderOrder = 2
      glowOuter.renderOrder = 3

      if (isHappy) {
        orb.scale.setScalar(1.3)
        orb.userData.floatHeight *= 1.8
        orb.userData.floatSpeed *= 1.3

        const sparkles = createSparkles(color)
        orb.add(sparkles)
        orb.userData.sparkles = sparkles
      }

      orbGroup.add(orb)
    }

    const clouds = []

    if (isHappy) {
      // Sky dome
      const skyTexture = createSkyGradientTexture(palette.skyTop, palette.skyBottom)
      const sky = new THREE.Mesh(
        new THREE.SphereGeometry(34, 32, 16),
        new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.BackSide, fog: false })
      )
      sky.position.y = 4
      group.add(sky)

      // Drifting clouds
      for (let i = 0; i < 6; i++) {
        const cloud = createCloud()
        const angle = (i / 6) * Math.PI * 2
        const radius = 9 + Math.random() * 5
        const baseY = 7 + Math.random() * 3

        cloud.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius)
        cloud.userData.baseY = baseY
        cloud.userData.phase = Math.random() * Math.PI * 2

        group.add(cloud)
        clouds.push(cloud)
      }

      // Big friendly sun
      const sun = createSun()
      sun.position.set(-7, 15, -9)
      group.add(sun)

      // Candy trees ringing the island
      const leafColors = ['#ffb3da', '#b6f5c1', '#fff5a0', '#bcdcff']
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2
        const radius = 8.5
        const tree = createTree(leafColors[i % leafColors.length])
        tree.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
        group.add(tree)
      }

      // Lollipops scattered closer in
      const candyColors = ['#ff6fae', '#6fd6ff', '#ffe16f']
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + 0.4
        const radius = 6.5
        const lollipop = createLollipop(candyColors[i % candyColors.length])
        lollipop.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius)
        group.add(lollipop)
      }
    }

    return { group, floor, orbGroup, palette, clouds, isHappy }
  }

  const worldCurrent = buildWorld(new THREE.Vector3(0, 0, 0), PALETTES.current, false)
  const worldHappy = buildWorld(WORLD_OFFSET, PALETTES.happy, true)

  // ---------- TV Model (placed on both islands) ----------
  gltfLoader.load(
    '/models/old-tv/tv-final.glb',
    (gltf) => {
      for (const world of [worldCurrent, worldHappy]) {
        const tv = gltf.scene.clone(true)
        tv.scale.set(1, 1, 1)
        tv.position.set(0.7, 0.25, 1)

        tv.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true

            if (world.isHappy) {
              child.material = child.material.clone()
              child.material.color.lerp(new THREE.Color('#ff8fd1'), 0.55)
              if (child.material.emissive) {
                child.material.emissive.lerp(new THREE.Color('#ffd1f0'), 0.4)
              }
            }
          }
        })

        world.group.add(tv)
      }
    },
    undefined,
    (error) => {
      console.error('GLB load error:', error)
    }
  )

  // ---------- Raycasting / Hover / Video ----------
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()

  let hoveredOrb = null
  let activeVideo = null
  let videoTexture = null

  function stopVideo() {
    if (activeVideo) {
      try {
        activeVideo.pause()
      } catch {}
      activeVideo.src = ''
      activeVideo.load()
      activeVideo = null
    }

    if (videoTexture) {
      videoTexture.dispose()
      videoTexture = null
    }

    tvFaceMaterial.map = null
    tvFaceMaterial.emissiveMap = null
    tvFaceMaterial.emissive.set('#004cff')
    tvFaceMaterial.emissiveIntensity = 0.5
    tvFaceMaterial.needsUpdate = true
  }

  function playMemoryVideo(memory) {
    if (activeVideo && activeVideo.dataset.key === memory.video) return

    stopVideo()

    const video = document.createElement('video')
    video.src = memory.video
    video.dataset.key = memory.video
    video.muted = true
    video.loop = true
    video.playsInline = true
    video.crossOrigin = 'anonymous'

    const onLoadedData = () => {
      video.removeEventListener('loadeddata', onLoadedData)

      videoTexture = new THREE.VideoTexture(video)
      videoTexture.colorSpace = THREE.SRGBColorSpace

      tvFaceMaterial.map = videoTexture
      tvFaceMaterial.emissiveMap = videoTexture
      tvFaceMaterial.emissive.set(memory.color)
      tvFaceMaterial.emissiveIntensity = 1.5
      tvFaceMaterial.needsUpdate = true

      video.play().catch(() => {

      })
    }

    video.addEventListener('loadeddata', onLoadedData)
    activeVideo = video
  }

  // ---------- Lights ----------
  const ambientLight = new THREE.AmbientLight('#ffffff', 0.5)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight('#ffffff', 1.5)
  directionalLight.castShadow = true
  directionalLight.position.set(3, 2, -8)
  scene.add(directionalLight)

  function onHover(event) {
    const rect = renderer.domElement.getBoundingClientRect()
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)

    raycaster.setFromCamera(mouse, camera)

    const intersects = raycaster.intersectObjects(
      [...worldCurrent.orbGroup.children, ...worldHappy.orbGroup.children],
      true
    )

    if (intersects.length > 0) {
      let orb = intersects[0].object

      while (orb.parent && !orb.userData?.radius) {
        orb = orb.parent
      }

      if (hoveredOrb !== orb) {
        if (hoveredOrb) hoveredOrb.userData.isHovered = false

        hoveredOrb = orb
        hoveredOrb.userData.isHovered = true

        playMemoryVideo(hoveredOrb.userData)
      }
    } else if (hoveredOrb) {
      hoveredOrb.userData.isHovered = false
      hoveredOrb = null
      stopVideo()
    }
  }

  window.addEventListener('mousemove', onHover)

  function onResize() {
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio))
  }

  window.addEventListener('resize', onResize)

  // ---------- Animation loop ----------
  const clock = new THREE.Clock()

  const DEFAULT_PARAMS = {
    fogEnabled: true,
    fogDensity: 0.025,
    glowStrength: 1,
    orbitSpeed: 1,
    floatiness: 1,
    world: 'current'
  }

  function updateOrbs(world, time, params, glowMult) {
    const palette = world.palette

    for (const orb of world.orbGroup.children) {
      const d = orb.userData
      const glow = d.glow
      const glowOuter = d.glowOuter
      const lightGlow = d.lightGlow

      const pulse = 0.5 + Math.sin(time * 2 + d.phase) * 0.5

      const emissiveColor = d.isHovered || d.rainbow ? d.color : palette.orbBase
      const glowColor     = d.isHovered || d.rainbow ? d.color : palette.orbSecondary
      const outerColor    = d.isHovered || d.rainbow ? d.color : palette.orbThird

      orb.material.emissive.set(emissiveColor)
      orb.material.emissiveIntensity = d.isHovered ? 0.9 : 0.5

      glow.material.color.set(glowColor)
      glowOuter.material.color.set(outerColor)

      lightGlow.color.set(d.isHovered || d.rainbow ? d.color : palette.orbBase)

      // Original baseline glow, but multiplied by slider ALWAYS
      const inner = (0.12 + pulse * 0.05) * glowMult
      const outer = (0.08 + pulse * 0.04) * glowMult

      glow.material.opacity = inner
      glowOuter.material.opacity = outer

      // Keep original scale feel; slightly boost with glowStrength so it’s visible
      if (d.isHovered) {
        glow.scale.setScalar(1.3 + pulse * 0.05 + glowMult * 0.02)
        glowOuter.scale.setScalar(1.75 + pulse * 0.08 + glowMult * 0.03)
      } else {
        glow.scale.setScalar(1.25 + pulse * 0.03 + glowMult * 0.02)
        glowOuter.scale.setScalar(1.7 + pulse * 0.05 + glowMult * 0.03)

        d.angle += d.speed * 0.01 * params.orbitSpeed
      }

      // Make the point light respond a bit too (helps “glow” feel without bloom)
      lightGlow.intensity = (d.isHovered ? 8 : 6) * (0.6 + glowMult * 0.5)

      // Orbit
      orb.position.x = Math.cos(d.angle + d.phase) * d.radius
      orb.position.z = Math.sin(d.angle + d.phase) * d.radius

      // Float
      orb.position.y =
        d.baseY +
        Math.sin(time * d.floatSpeed + d.phase) *
        (d.floatHeight * params.floatiness)

      if (d.sparkles) {
        d.sparkles.rotation.y += 0.012 * (0.5 + params.orbitSpeed)
        d.sparkles.rotation.x += 0.006
      }
    }
  }

  function updateClouds(world, time) {
    for (const cloud of world.clouds) {
      cloud.position.y = cloud.userData.baseY + Math.sin(time * 0.4 + cloud.userData.phase) * 0.4
      cloud.rotation.y += 0.0008
    }
  }

  // ---------- Camera flight between islands ----------
  let activeWorld = 'current'
  let transition = null
  const TRANSITION_DURATION = 3
  const TRANSITION_ARC_HEIGHT = 5

  const tick = () => {
    const time = clock.getElapsedTime()

    const params = getParams() ?? DEFAULT_PARAMS

    // Kick off a camera flight when the requested world changes
    const requestedWorld = PALETTES[params.world] ? params.world : 'current'
    if (requestedWorld !== activeWorld) {
      const anchor = WORLD_ANCHORS[requestedWorld] ?? WORLD_ANCHORS.current

      transition = {
        fromPos: camera.position.clone(),
        toPos: anchor.camPos.clone(),
        fromTarget: orbitControls.target.clone(),
        toTarget: anchor.target.clone(),
        start: time
      }

      orbitControls.enabled = false
      activeWorld = requestedWorld
    }

    if (transition) {
      const t = Math.min((time - transition.start) / TRANSITION_DURATION, 1)
      const ease = t * t * (3 - 2 * t)

      camera.position.lerpVectors(transition.fromPos, transition.toPos, ease)
      camera.position.y += Math.sin(ease * Math.PI) * TRANSITION_ARC_HEIGHT
      orbitControls.target.lerpVectors(transition.fromTarget, transition.toTarget, ease)
      camera.lookAt(orbitControls.target)

      if (t >= 1) {
        transition = null
        orbitControls.enabled = true
      }
    } else {
      orbitControls.update()
    }

    // ---------- Atmosphere transition (fog / background / lights) ----------
    const palette = PALETTES[activeWorld] ?? PALETTES.current
    const lerpT = 0.04

    currentColors.fog.lerp(scratchColor.set(palette.fog), lerpT)
    currentColors.background.lerp(scratchColor.set(palette.background), lerpT)
    currentColors.ambient.lerp(scratchColor.set(palette.ambient), lerpT)
    currentColors.directional.lerp(scratchColor.set(palette.directional), lerpT)
    currentAmbientIntensity += (palette.ambientIntensity - currentAmbientIntensity) * lerpT
    currentDirectionalIntensity += (palette.directionalIntensity - currentDirectionalIntensity) * lerpT

    renderer.setClearColor(currentColors.background, 1)

    const fogDensity = activeWorld === 'happy' ? params.fogDensity * 0.25 : params.fogDensity

    if (params.fogEnabled) {
      if (!scene.fog) scene.fog = new THREE.FogExp2(currentColors.fog.getHexString(), fogDensity)
      scene.fog.density = fogDensity
      scene.fog.color.copy(currentColors.fog)
    } else {
      scene.fog = null
    }

    const hoveredColor = hoveredOrb?.userData?.color ?? null

    if (hoveredColor) {
      ambientLight.color.set(hoveredColor)
      directionalLight.color.set(hoveredColor)
      ambientLight.intensity = currentAmbientIntensity + 0.15
      directionalLight.intensity = currentDirectionalIntensity + 0.2
    } else {
      ambientLight.color.copy(currentColors.ambient)
      directionalLight.color.copy(currentColors.directional)
      ambientLight.intensity = currentAmbientIntensity
      directionalLight.intensity = currentDirectionalIntensity
    }

    const glowMult = params.glowStrength

    updateOrbs(worldCurrent, time, params, glowMult)
    updateOrbs(worldHappy, time, params, glowMult)
    updateClouds(worldHappy, time)

    renderer.render(scene, camera)
    animationId = requestAnimationFrame(tick)
  }

  tick()

  // ---------- Cleanup ----------
  return () => {
    cancelAnimationFrame(animationId)

    window.removeEventListener('resize', onResize)
    window.removeEventListener('mousemove', onHover)

    stopVideo()

    orbitControls.dispose()
    renderer.dispose()

    scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose()

      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose())
        } else {
          obj.material.dispose()
        }
      }
    })

    for (const tex of [
      floorAlpha,
      floorColorTexture,
      floorARMTexture,
      floorNormalTexture,
      floorDisplacementTexture
    ]) {
      tex?.dispose?.()
    }
  }
}
