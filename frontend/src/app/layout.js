import './globals.css'
import { Inter } from 'next/font/google'
import { AuthProvider } from '../components/SessionProvider';
import Navbar from '../components/Navbar'; // <--- Import Navbar

const inter = Inter({ subsets: ['latin'] })

export const metadata = { title: 'StreamFlix 2.0', description: 'Watch Movies' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className} style={{ margin: 0, backgroundColor: '#111', color: 'white' }}>
        <AuthProvider>
          <Navbar /> {/* <--- Place Navbar here so it is always on top */}
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}