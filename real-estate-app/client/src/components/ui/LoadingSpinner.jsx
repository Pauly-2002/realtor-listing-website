export default function LoadingSpinner({ size = 'md', color = 'primary' }) {
  const sizes = { sm: 'h-5 w-5', md: 'h-8 w-8', lg: 'h-12 w-12', xl: 'h-16 w-16' }
  const colors = { primary: 'border-primary', white: 'border-white', gray: 'border-gray-400' }
  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-4 ${colors[color]} border-t-transparent`}
        role="status"
        aria-label="Loading"
      />
    </div>
  )
}
