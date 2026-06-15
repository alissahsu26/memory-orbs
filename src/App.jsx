import { useCallback, useState } from 'react'
import SceneCanvas from './SceneCanvas'
import LoadingOverlay from './LoadingOverlay'
import ControlsPanel from './ControlsPanel'
import WorldToggle from './WorldToggle'
import QuoteCard from './QuoteCard'

export default function App() {
  const [isLoaded, setIsLoaded] = useState(false)

  const [orbitSpeed, setOrbitSpeed] = useState(1)
  const [fogEnabled, setFogEnabled] = useState(true)
  const [fogDensity, setFogDensity] = useState(0.05)
  const [floatiness, setFloatiness] = useState(1)
  const [glowStrength, setGlowStrength] = useState(1)
  const [world, setWorld] = useState('current')

  const [panelOpen, setPanelOpen] = useState(true)

  const handleWorldToggle = useCallback(() => {
    setWorld((w) => (w === 'current' ? 'happy' : 'current'))
  }, [])

  // ✅ stable function identity across renders
  const handleLoaded = useCallback(() => {
    setIsLoaded(true)
  }, [])

  return (
    <>
      {!isLoaded && <LoadingOverlay />}

      <SceneCanvas
        orbitSpeed={orbitSpeed}
        fogEnabled={fogEnabled}
        fogDensity={fogDensity}
        floatiness={floatiness}
        glowStrength={glowStrength}
        world={world}
        onLoaded={handleLoaded}
        hidden={!isLoaded}
      />

      <WorldToggle world={world} onToggle={handleWorldToggle} />

      <QuoteCard world={world} />

      <ControlsPanel
        orbitSpeed={orbitSpeed}
        setOrbitSpeed={setOrbitSpeed}
        fogEnabled={fogEnabled}
        setFogEnabled={setFogEnabled}
        fogDensity={fogDensity}
        setFogDensity={setFogDensity}
        floatiness={floatiness}
        setFloatiness={setFloatiness}
        glowStrength={glowStrength}
        setGlowStrength={setGlowStrength}
        panelOpen={panelOpen}
        setPanelOpen={setPanelOpen}
      />
    </>
  )
}
