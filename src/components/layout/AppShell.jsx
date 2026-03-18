import Navbar from './Navbar'

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-[#0f1923]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  )
}
