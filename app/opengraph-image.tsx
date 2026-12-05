import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { BRAND, RudimentMark } from '@/lib/brand'

export const alt = 'FX Checker, built from the rudiments. An exchange-rate checker made with Rudiment UI.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const grid =
  'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)'

const LIME = '#CEF739'
const UP = '#42EB05'
const DOWN = '#FF4141'

/** A static sketch of the rate chart, so the card needs no network call at build time. */
const SERIES = [32, 38, 30, 44, 40, 52, 47, 41, 36, 45, 58, 54, 62, 57, 66, 71, 64, 75, 82, 78, 88, 84, 92]

function Spark() {
  const w = 400
  const h = 150
  const max = Math.max(...SERIES)
  const min = Math.min(...SERIES)
  const pts = SERIES.map((v, i) => [(i / (SERIES.length - 1)) * w, h - ((v - min) / (max - min)) * (h - 10) - 5])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs>
        <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={LIME} stopOpacity="0.55" />
          <stop offset="100%" stopColor={LIME} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line} L${w} ${h} L0 ${h} Z`} fill="url(#fill)" />
      <path d={line} fill="none" stroke={LIME} strokeWidth="3" />
    </svg>
  )
}

function Row({ pair, rate, pct, up }: { pair: string; rate: string; pct: string; up: boolean }) {
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 17 }}>
      <span style={{ color: '#9d9d9d' }}>{pair}</span>
      <span style={{ color: '#fff' }}>{rate}</span>
      <span style={{ color: up ? UP : DOWN }}>{pct}</span>
    </div>
  )
}

const font = (pkg: string, file: string) => readFile(join(process.cwd(), 'node_modules/@fontsource', pkg, 'files', file))

export default async function OpengraphImage() {
  const [mono400, mono700] = await Promise.all([
    font('jetbrains-mono', 'jetbrains-mono-latin-400-normal.woff'),
    font('jetbrains-mono', 'jetbrains-mono-latin-700-normal.woff'),
  ])
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: BRAND.night,
          backgroundImage: grid,
          backgroundSize: '40px 40px',
          padding: 72,
          color: BRAND.paper,
          fontFamily: 'Mono',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 600 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <RudimentMark size={44} inverted />
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 700 }}>rudiment</span>
              <span style={{ fontSize: 20, color: '#a3a3a3' }}>/ui</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', flexDirection: 'column', fontSize: 64, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
              <span>FX rates, built</span>
              <span>
                from the rudiments<span style={{ color: BRAND.point }}>.</span>
              </span>
            </div>
            <div style={{ fontSize: 24, color: '#d4d4d4', lineHeight: 1.4 }}>
              An exchange-rate checker made with Rudiment UI, Next.js and Netlify.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 28, fontSize: 16, letterSpacing: 2, color: '#a3a3a3' }}>
            {['55 CURRENCIES', 'HISTORY', 'FAVORITES', 'LOG'].map((label) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: BRAND.point }} />
                {label}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
              width: 440,
              padding: 20,
              borderRadius: 20,
              background: '#171719',
              border: '1px solid #2e2e2e',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>USD/EUR</span>
              <span style={{ fontSize: 15, color: '#9d9d9d' }}>1M</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
              <span style={{ fontSize: 44, fontWeight: 700, color: LIME }}>853.02</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 18, color: UP }}>
                <svg width="12" height="10" viewBox="0 0 12 10">
                  <path d="M6 0 12 10H0z" fill={UP} />
                </svg>
                +0.16%
              </span>
            </div>
            <Spark />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6, borderTop: '1px dashed #3d3d3d' }}>
              <Row pair="GBP/USD" rate="1.3575" pct="−0.22%" up={false} />
              <Row pair="USD/JPY" rate="157.91" pct="+0.04%" up />
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Mono', data: mono400, weight: 400, style: 'normal' },
        { name: 'Mono', data: mono700, weight: 700, style: 'normal' },
      ],
    },
  )
}
