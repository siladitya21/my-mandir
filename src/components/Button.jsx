const base =
  'cursor-pointer rounded border transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-focus ' +
  'disabled:cursor-default disabled:opacity-50'

const variants = {
  default: 'border-edge hover:border-gold hover:bg-[#24140a]',
  primary: 'border-ember bg-ember hover:bg-[#ab1a22]',
}

export default function Button({ variant = 'default', className = '', ...props }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...props} />
}
