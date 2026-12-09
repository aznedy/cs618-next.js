import './globals.css'
import { cookies } from 'next/headers'
import { Roboto_Slab } from 'next/font/google'
import Image from 'next/image'
import Link from 'next/link'
import logo from './logo.png'
import { initDatabase } from '@/db/init'
import { getUserInfoByToken } from '@/data/users'
import { Navigation } from '@/components/Navigation'
import { SocketNotifications } from '@/components/SocketNotifications'

// next/font downloads the font at build time and serves it from our own
// domain. `variable` exposes it as a CSS custom property for globals.css.
const robotoSlab = Roboto_Slab({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto-slab',
})

// Pages fill in %s with their own title (see generateMetadata on posts/[id]).
export const metadata = {
  title: {
    default: 'McDuck Recipes Blog!',
    template: '%s - McDuck Recipes Blog!',
  },
  description: 'A blog for sharing recipes.',
}

async function logoutAction() {
  'use server'
  cookies().delete('AUTH_TOKEN')
}

export default async function RootLayout({ children }) {
  const token = cookies().get('AUTH_TOKEN')
  await initDatabase()
  const user = await getUserInfoByToken(token?.value)
  return (
    <html lang='en' className={robotoSlab.variable}>
      <body>
        <div className='site'>
          <header className='site-header'>
            <Link href='/'>
              <Image src={logo} alt='CS618 logo' width={160} priority />
            </Link>
            <nav>
              <Navigation
                username={user?.username}
                logoutAction={logoutAction}
              />
            </nav>
          </header>
          <hr />
          <main>{children}</main>
        </div>
        {/* Client component: opens the Socket.IO connection in the browser */}
        <SocketNotifications />
      </body>
    </html>
  )
}
