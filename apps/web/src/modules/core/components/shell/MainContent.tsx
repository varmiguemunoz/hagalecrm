import { Outlet } from 'react-router'

export function MainContent() {
  return (
    <main id="main" tabIndex={-1} className="safe-area-bottom safe-area-inline min-w-0 outline-none">
      <div className="px-4 py-8 sm:px-8 lg:px-12 lg:py-14">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </div>
    </main>
  )
}
