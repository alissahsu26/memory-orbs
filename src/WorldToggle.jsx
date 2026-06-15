import './WorldToggle.css'

export default function WorldToggle({ world, onToggle }) {
  const isHappy = world === 'happy'

  return (
    <button className={`worldToggle ${isHappy ? 'happy' : 'current'}`} onClick={onToggle} type="button">
      {isHappy ? '🌙 Back to Current World' : '🌈 Enter Happy World'}
    </button>
  )
}
