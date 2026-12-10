import { LuTriangleAlert } from 'react-icons/lu'

export function FormError({ message }: { message?: string }) {
  if (!message) return null

  return (
    <p role="alert" className="flex items-start gap-2 rounded-ui bg-danger-soft px-3 py-2 text-sm text-danger">
      <LuTriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  )
}
