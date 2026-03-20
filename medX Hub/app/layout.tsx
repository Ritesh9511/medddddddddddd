import './globals.css'
import { ReactNode } from 'react'
import { Providers } from './Providers'

export const metadata = {
  title: 'MedX Hub',
  description: 'EdTech platform for medical students.',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
