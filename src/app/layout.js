// App Router RootLayout replaces the legacy Pages Router `_app.js` and `_document.js`.
// Bundling Montserrat locally via @fontsource avoids build-time network fetches from Google Fonts.
import '@fontsource-variable/montserrat'
import '@/styles/globals.css'
import Footer from '@/components/Footer'
import MotionPreferences from '@/components/MotionPreferences'
import Navbar from '@/components/Navbar'
import SneakyNinja from '@/components/SneakyNinja'

// App Router Metadata API replaces `next/head` from Next.js 13.
export const metadata = {
  title: 'Guhan Portfolio',
  icons: { icon: '/favicon.ico' },
}

// Inline script runs before first paint to prevent a light/dark flash (FOUC).
// Because it toggles `.dark` on <html> before React hydrates, <html> uses suppressHydrationWarning.
const initialTheme = `
  (() => {
    let saved;
    try { saved = localStorage.getItem('theme'); } catch {}
    const dark = saved === 'dark' ||
      (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  })();
`

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialTheme }} />
      </head>
      {/* suppressHydrationWarning prevents hydration mismatches from browser extensions (e.g. Grammarly) mutating <body>. */}
      <body className="font-sans bg-light w-full min-h-screen dark:bg-dark" suppressHydrationWarning>
        {/* Client boundary for Framer Motion's reduced-motion config so RootLayout stays a Server Component. */}
        <MotionPreferences>
          <Navbar />
          {children}
          <Footer />
          <SneakyNinja />
        </MotionPreferences>
      </body>
    </html>
  )
}
