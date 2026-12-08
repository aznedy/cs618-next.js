import { deserializePageInfos } from 'next/dist/build/utils'

export const metadata = {
  title: 'Full-Stack Next.js Blog',
  description: 'A Gucci Blog Environment for Recipes, McDuck!',
}

export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
