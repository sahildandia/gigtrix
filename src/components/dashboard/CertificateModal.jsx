import { useEffect, useRef } from 'react'
import { Download, X } from 'lucide-react'
import { Button } from '../ui/Button'

function drawCertificate(canvas, cert) {
  const ctx = canvas.getContext('2d')
  const w = 1200
  const h = 840
  canvas.width = w
  canvas.height = h

  // Dark luxury background
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, '#09090b')
  bg.addColorStop(0.5, '#141418')
  bg.addColorStop(1, '#0c0a09')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  // Warm radial glow
  const glow = ctx.createRadialGradient(w / 2, h / 2 - 40, 40, w / 2, h / 2 - 40, 560)
  glow.addColorStop(0, 'rgba(249, 115, 22, 0.16)')
  glow.addColorStop(1, 'rgba(249, 115, 22, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)

  // Outer & inner borders
  ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)'
  ctx.lineWidth = 4
  ctx.strokeRect(36, 36, w - 72, h - 72)

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(52, 52, w - 104, h - 104)

  // Corner accents
  const corners = [
    [36, 36],
    [w - 36, 36],
    [36, h - 36],
    [w - 36, h - 36],
  ]
  ctx.fillStyle = '#f97316'
  corners.forEach(([cx, cy]) => {
    ctx.beginPath()
    ctx.arc(cx, cy, 6, 0, Math.PI * 2)
    ctx.fill()
  })

  // Brand title
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fb923c'
  ctx.font = '600 22px "JetBrains Mono", monospace'
  ctx.fillText('GIGTRIX TECH COMMUNITY', w / 2, 140)

  ctx.fillStyle = '#ffffff'
  ctx.font = '700 56px "Sora", sans-serif'
  ctx.fillText('Certificate of Achievement', w / 2, 225)

  // Divider line
  const line = ctx.createLinearGradient(w / 2 - 180, 0, w / 2 + 180, 0)
  line.addColorStop(0, 'rgba(249,115,22,0)')
  line.addColorStop(0.5, 'rgba(249,115,22,0.9)')
  line.addColorStop(1, 'rgba(249,115,22,0)')
  ctx.strokeStyle = line
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(w / 2 - 180, 260)
  ctx.lineTo(w / 2 + 180, 260)
  ctx.stroke()

  // Subtitle
  ctx.fillStyle = '#a1a1aa'
  ctx.font = '400 22px "Inter", sans-serif'
  ctx.fillText('This certificate is proudly presented to', w / 2, 330)

  // Recipient Name
  ctx.fillStyle = '#ffffff'
  ctx.font = '700 64px "Sora", sans-serif'
  ctx.fillText(cert.recipient_name || 'Recipient Name', w / 2, 425)

  // Achievement
  ctx.fillStyle = '#d4d4d8'
  ctx.font = '400 23px "Inter", sans-serif'
  ctx.fillText('for outstanding contribution and completion of', w / 2, 495)

  ctx.fillStyle = '#fdba74'
  ctx.font = '600 32px "Sora", sans-serif'
  ctx.fillText(cert.title || 'GigTrix Program', w / 2, 550)

  // Footer info
  ctx.fillStyle = '#a1a1aa'
  ctx.font = '500 16px "JetBrains Mono", monospace'
  ctx.textAlign = 'left'
  ctx.fillText(`CERTIFICATE ID: ${cert.certificate_code || 'GT-CERT'}`, 100, 700)
  ctx.fillText(`CATEGORY: ${(cert.category || 'Official').toUpperCase()}`, 100, 730)

  ctx.textAlign = 'right'
  ctx.fillText(`ISSUED: ${cert.issue_date || new Date().toISOString().slice(0, 10)}`, w - 100, 700)
  ctx.fillStyle = '#ffffff'
  ctx.font = '600 20px "Sora", sans-serif'
  ctx.fillText('GigTrix Core Leadership', w - 100, 734)
}

export function CertificateModal({ certificate, onClose }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (canvasRef.current && certificate) {
      drawCertificate(canvasRef.current, certificate)
    }
  }, [certificate])

  if (!certificate) return null

  const handleDownload = () => {
    if (!canvasRef.current) return
    const url = canvasRef.current.toDataURL('image/png')
    const link = document.createElement('a')
    link.download = `${certificate.certificate_code || 'gigtrix-certificate'}.png`
    link.href = url
    link.click()
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-white/10 bg-ink-900 p-4 shadow-glow-lg sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">{certificate.title}</h3>
            <p className="font-mono text-xs text-ink-400">{certificate.certificate_code}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" onClick={handleDownload}>
              <Download className="size-4" />
              Download PNG
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/5 text-ink-300 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-950">
          <canvas ref={canvasRef} className="block h-auto w-full" />
        </div>
      </div>
    </div>
  )
}
