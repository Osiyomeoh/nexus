import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NEXUS | Multi-Agent Orchestrator',
  description: 'Submit one job. NEXUS hires the specialists, verifies trust, assembles the result.',
}

const TAILWIND_CONFIG = `
tailwind.config = {
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "background":                "#050905",
        "surface":                   "#080E09",
        "surface-dim":               "#06080A",
        "surface-container-lowest":  "#080E09",
        "surface-container-low":     "#0C1410",
        "surface-container":         "#101810",
        "surface-container-high":    "#141F15",
        "surface-container-highest": "#1A2A1B",
        "surface-variant":           "#1A2A1B",
        "surface-bright":            "#213022",
        "on-surface":                "#D9FFE6",
        "on-surface-variant":        "#7AAE8A",
        "primary":                   "#33D474",
        "primary-container":         "#1FA855",
        "primary-fixed":             "#A8FFD0",
        "primary-fixed-dim":         "#33D474",
        "on-primary":                "#020902",
        "on-primary-container":      "#020902",
        "on-primary-fixed":          "#020902",
        "on-primary-fixed-variant":  "#0D4A1C",
        "secondary":                 "#7AAE8A",
        "secondary-container":       "#1A2A1B",
        "secondary-fixed":           "#C2FFD6",
        "secondary-fixed-dim":       "#7AAE8A",
        "on-secondary":              "#D9FFE6",
        "on-secondary-container":    "#A8FFD0",
        "on-secondary-fixed":        "#D9FFE6",
        "on-secondary-fixed-variant":"#4A7A5A",
        "tertiary":                  "#FFB020",
        "tertiary-container":        "#A06800",
        "tertiary-fixed":            "#FFE0A0",
        "tertiary-fixed-dim":        "#FFB020",
        "on-tertiary":               "#3A2000",
        "on-tertiary-container":     "#3A2000",
        "on-tertiary-fixed":         "#3A2000",
        "on-tertiary-fixed-variant": "#6A4000",
        "error":                     "#FF4B6E",
        "error-container":           "#7A001A",
        "on-error":                  "#3A0010",
        "on-error-container":        "#FFB0BC",
        "outline":                   "#3F6B4A",
        "outline-variant":           "#1A2A1B",
        "inverse-surface":           "#D9FFE6",
        "inverse-on-surface":        "#0C1410",
        "inverse-primary":           "#1FA855",
        "surface-tint":              "#33D474",
        "on-background":             "#D9FFE6",
      },
      fontFamily: {
        "body-sm":    ["Hanken Grotesk", "sans-serif"],
        "body-lg":    ["Hanken Grotesk", "sans-serif"],
        "title-md":   ["Hanken Grotesk", "sans-serif"],
        "headline-lg":["Hanken Grotesk", "sans-serif"],
        "display-lg": ["Hanken Grotesk", "sans-serif"],
        "mono-label": ["JetBrains Mono", "monospace"],
        "mono-data":  ["JetBrains Mono", "monospace"],
      },
      fontSize: {
        "body-sm":    ["14px", { lineHeight: "20px", fontWeight: "400" }],
        "body-lg":    ["16px", { lineHeight: "24px", fontWeight: "400" }],
        "title-md":   ["20px", { lineHeight: "28px", fontWeight: "600" }],
        "headline-lg":["32px", { lineHeight: "40px", letterSpacing: "-0.01em", fontWeight: "700" }],
        "display-lg": ["48px", { lineHeight: "56px", letterSpacing: "-0.025em", fontWeight: "800" }],
        "mono-label": ["11px", { lineHeight: "16px", letterSpacing: "0.06em", fontWeight: "700" }],
        "mono-data":  ["13px", { lineHeight: "18px", letterSpacing: "-0.01em", fontWeight: "500" }],
      },
      borderRadius: { DEFAULT: "2px", lg: "4px", xl: "8px", full: "9999px" },
      spacing: {
        "gutter":   "20px",
        "stack-sm": "8px",
        "stack-md": "16px",
        "stack-lg": "32px",
        "unit":     "4px",
      },
    },
  },
}
`

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
        <style>{`.material-symbols-outlined { font-variation-settings: 'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24; font-family: 'Material Symbols Outlined'; vertical-align: middle; }`}</style>
        <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries" />
        <script id="tailwind-config" dangerouslySetInnerHTML={{ __html: TAILWIND_CONFIG }} />
      </head>
      <body className="bg-background text-on-surface font-body-sm antialiased">
        {children}
      </body>
    </html>
  )
}
