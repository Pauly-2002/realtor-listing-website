export default function Badge({ children, variant = 'default', size = 'sm', className = '' }) {
  const variants = {
    default: 'bg-gray-100 text-gray-700',
    primary: 'bg-primary text-white',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-yellow-100 text-yellow-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    sale: 'bg-primary text-white',
    rent: 'bg-navy text-white',
    available: 'bg-green-100 text-green-700',
    sold: 'bg-red-100 text-red-700',
    rented: 'bg-blue-100 text-blue-700'
  }
  const sizes = {
    xs: 'px-1.5 py-0.5 text-xs',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm'
  }
  return (
    <span className={`inline-flex items-center font-semibold rounded-full ${variants[variant] || variants.default} ${sizes[size]} ${className}`}>
      {children}
    </span>
  )
}
