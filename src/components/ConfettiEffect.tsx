import { useEffect } from 'react'
import confetti from 'canvas-confetti'

interface Props {
  trigger: boolean
}

export default function ConfettiEffect({ trigger }: Props) {
  useEffect(() => {
    if (!trigger) return

    const colors = ['#2E5BFF', '#FF6B9D', '#FFD166', '#06D6A0', '#FF9F43', '#A855F7']

    // Big center burst
    confetti({
      particleCount: 100,
      spread: 120,
      origin: { x: 0.5, y: 0.55 },
      colors,
      startVelocity: 50,
      scalar: 1.2,
      shapes: ['circle', 'square'],
    })

    // Side streams
    const end = Date.now() + 2500
    const frame = () => {
      confetti({
        particleCount: 8,
        angle: 60,
        spread: 65,
        origin: { x: 0 },
        colors,
        startVelocity: 55,
        gravity: 0.85,
        scalar: 1.1,
      })
      confetti({
        particleCount: 8,
        angle: 120,
        spread: 65,
        origin: { x: 1 },
        colors,
        startVelocity: 55,
        gravity: 0.85,
        scalar: 1.1,
      })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  }, [trigger])

  return null
}
