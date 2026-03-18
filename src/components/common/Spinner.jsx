const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  return (
    <div className={`${sizes[size]} ${className} border-2 border-slate-700 border-t-forest-500 rounded-full animate-spin`} />
  )
}

export const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#0f1923]">
    <div className="flex flex-col items-center gap-4">
      <Spinner size="lg" />
      <p className="text-slate-400 font-body text-sm">Loading...</p>
    </div>
  </div>
)

export default Spinner
