import '@fontsource-variable/montserrat'
import '@/styles/globals.css'
import Footer from '@/components/Footer'
import MotionPreferences from '@/components/MotionPreferences'
import Navbar from '@/components/Navbar'

export const metadata = {
  title: 'Guhan Portfolio',
  icons: { icon: '/favicon.ico' },
}

// Apply the preference before the first paint. Hydration may see the resulting class on <html>.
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
      <body className="font-sans bg-light w-full min-h-screen dark:bg-dark" suppressHydrationWarning>
        <MotionPreferences>
          <Navbar />
          {children}
          <Footer />
        </MotionPreferences>
      </body>
    </html>
  )
}
