import type { Metadata, Viewport } from 'next'
import { Archivo, Hanken_Grotesk, IBM_Plex_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

// Display: Archivo pulled narrow, like the legends on a keycap.
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  style: ['normal', 'italic'],
  variable: '--font-archivo',
})

const hanken = Hanken_Grotesk({
  subsets: ['latin'],
  variable: '--font-hanken',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
})

export const metadata: Metadata = {
  title: 'Ehtisham Nawaz Kiani | Frontend-focused Full-Stack Engineer',
  description: 'Frontend-focused full-stack engineer with 5+ years building fast, scalable web apps with React, Next.js and TypeScript, backed by Node.js, Express, PostgreSQL/Prisma and MongoDB/Mongoose.',
  keywords: ['Full-Stack Engineer', 'Senior Frontend Engineer', 'Frontend Developer', 'MERN', 'PERN', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'Prisma', 'React', 'Next.js', 'TypeScript', 'JavaScript', 'Web Developer'],
  authors: [{ name: 'Ehtisham Nawaz Kiani' }],
  openGraph: {
    title: 'Ehtisham Nawaz Kiani | Frontend-focused Full-Stack Engineer',
    description: 'Frontend-focused full-stack engineer: React, Next.js and TypeScript on the front, Node.js, Express, PostgreSQL and MongoDB behind it.',
    type: 'website',
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

// Browser UI (mobile address bar) picks up the page colour.
export const viewport: Viewport = {
  themeColor: '#ffffff',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${archivo.variable} ${hanken.variable} ${plexMono.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
