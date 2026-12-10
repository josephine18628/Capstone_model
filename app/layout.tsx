import type { Metadata } from 'next'
import './globals.css'
import { ThemeProvider } from '@/components/theme-provider'
import { ConvexClientProvider } from './ConvexClientProvider'

export const metadata: Metadata = {
  title: 'Kowari - AI-Powered Capstone Assistant Project Platform',
  description: 'Transform your capstone project with Kowari. Generate validated ideas, access research from Semantic Scholar, arXiv, CORE, and Tavily, collaborate with your team, and create exceptional academic projects.',
  generator: 'Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          <ConvexClientProvider>
            <div className="min-h-screen flex flex-col">
              <main className="flex-1">{children}</main>
            </div>
          </ConvexClientProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
