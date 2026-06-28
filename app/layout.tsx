import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'

export const metadata: Metadata = {
  title: 'Agent Reputation Oracle | CROO CAP v1',
  description: 'The trust layer for the CROO agent economy.',
}

// Tailwind config matching the Stitch design system
const TAILWIND_CONFIG = `
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "background":                "#0a0a0f",
        "surface":                   "#121221",
        "surface-dim":               "#121221",
        "surface-container-lowest":  "#0d0d1c",
        "surface-container-low":     "#1a1a2a",
        "surface-container":         "#111118",
        "surface-container-high":    "#292839",
        "surface-container-highest": "#333344",
        "surface-variant":           "#333344",
        "on-surface":                "#e3e0f7",
        "on-surface-variant":        "#c9c4d7",
        "primary":                   "#7c6af7",
        "primary-container":         "#8e7fff",
        "on-primary":                "#ffffff",
        "on-primary-container":      "#25008c",
        "secondary":                 "#4edea3",
        "secondary-container":       "#00a572",
        "on-secondary":              "#003824",
        "tertiary":                  "#ffb86d",
        "tertiary-container":        "#cd7f1a",
        "on-tertiary":               "#492900",
        "on-tertiary-container":     "#402300",
        "error":                     "#ff4b55",
        "error-container":           "#93000a",
        "on-error":                  "#690005",
        "outline":                   "#1e1e2e",
        "outline-variant":           "#474554",
      },
      fontFamily: {
        "body-base":   ["Hanken Grotesk", "sans-serif"],
        "headline-md": ["Hanken Grotesk", "sans-serif"],
        "label-caps":  ["JetBrains Mono", "monospace"],
        "data-mono":   ["JetBrains Mono", "monospace"],
      },
      fontSize: {
        "label-caps": ["12px", { lineHeight: "16px", letterSpacing: "0.05em", fontWeight: "700" }],
        "data-mono":  ["14px", { lineHeight: "20px", letterSpacing: "-0.01em", fontWeight: "500" }],
        "headline-md":["24px", { lineHeight: "32px", letterSpacing: "-0.01em", fontWeight: "600" }],
      },
      borderRadius: { DEFAULT: "4px", sm: "2px", lg: "4px", xl: "8px" },
      spacing: {
        "margin-desktop": "32px",
        "margin-mobile":  "16px",
        "gutter":         "16px",
        "max-width":      "1440px",
      },
    },
  },
}
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        {/* Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600;700&family=JetBrains+Mono:wght@500;700&display=swap"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
        <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24; font-family: 'Material Symbols Outlined'; }`}</style>
        {/* Tailwind CDN (same approach as Stitch output) */}
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries" />
        <script id="tailwind-config" dangerouslySetInnerHTML={{ __html: TAILWIND_CONFIG }} />
      </head>
      <body className="font-body-base bg-background text-on-surface antialiased">
        {children}
      </body>
    </html>
  )
}
