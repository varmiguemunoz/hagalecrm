import { Outlet } from 'react-router'

export function MainContent() {
  return (
    <main id="main" tabIndex={-1} className="min-w-0 px-4 py-8 outline-none sm:px-8 lg:px-12 lg:py-14">
      <div className="mx-auto max-w-6xl">
        <Outlet />
      </div>
    </main>
  )
}
