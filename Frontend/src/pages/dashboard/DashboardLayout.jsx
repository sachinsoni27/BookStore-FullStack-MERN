import { useEffect, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { HiViewGridAdd } from "react-icons/hi";
import { MdOutlineLocalShipping } from "react-icons/md";
import { FiMessageSquare, FiUserPlus } from "react-icons/fi";

const getAdminName = () => {
  try {
    const tokenPayload = localStorage.getItem('token')?.split('.')[1]
    if (!tokenPayload) return 'Admin'

    const base64Payload = tokenPayload.replace(/-/g, '+').replace(/_/g, '/')
    const paddedPayload = base64Payload.padEnd(Math.ceil(base64Payload.length / 4) * 4, '=')
    const payload = JSON.parse(window.atob(paddedPayload))
    return typeof payload.username === 'string' && payload.username ? payload.username : 'Admin'
  } catch {
    return 'Admin'
  }
}

const DashboardLayout = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const profileMenuRef = useRef(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const adminName = getAdminName()
  const isActiveRoute = (path) => path === '/dashboard'
    ? pathname === path
    : pathname === path || pathname.startsWith(`${path}/`)
  const sidebarLinkClass = (path) => `inline-flex items-center justify-center rounded-lg py-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${
    isActiveRoute(path) ? 'bg-white text-purple-600' : 'text-gray-400 hover:bg-gray-700 hover:text-white'
  }`

  useEffect(() => {
    if (!isProfileMenuOpen) return undefined

    const closeProfileMenu = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) setIsProfileMenuOpen(false)
    }
    const handleEscape = (event) => {
      if (event.key === 'Escape') setIsProfileMenuOpen(false)
    }

    document.addEventListener('pointerdown', closeProfileMenu)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', closeProfileMenu)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isProfileMenuOpen])

  const handleSearch = (event) => {
    event.preventDefault()
    const query = searchQuery.trim()
    const destination = query
      ? `/dashboard/orders?search=${encodeURIComponent(query)}`
      : '/dashboard/orders'
    navigate(destination)
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate("/admin", { replace: true })
  }

  return (
    <section className="flex md:bg-gray-100 min-h-screen overflow-hidden">
    <aside className="hidden sm:flex sm:flex-col">
      <a href="/" aria-label="Bookstore home" title="Bookstore home" className="inline-flex items-center justify-center h-20 w-20 bg-purple-600 hover:bg-purple-500 focus:bg-purple-500">
        <img src="/logoicon.png" alt="" className="h-12 w-12 object-contain" />
      </a>
      <div className="flex-grow flex flex-col justify-between text-gray-500 bg-gray-800">
        <nav className="flex flex-col mx-4 my-6 space-y-4">
          <Link to="/dashboard/manage-books" aria-label="Manage books" title="Manage books" aria-current={isActiveRoute('/dashboard/manage-books') ? 'page' : undefined} className={sidebarLinkClass('/dashboard/manage-books')}>
            <span className="sr-only">Manage books</span>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
          </Link>
          <Link to="/dashboard" aria-current={isActiveRoute('/dashboard') ? 'page' : undefined} className={sidebarLinkClass('/dashboard')}>
            <span className="sr-only">Dashboard</span>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </Link>
          <Link to="/dashboard/add-new-book" aria-current={isActiveRoute('/dashboard/add-new-book') ? 'page' : undefined} className={sidebarLinkClass('/dashboard/add-new-book')}>
            <span className="sr-only">Add Book</span>
            <HiViewGridAdd className="h-6 w-6"/>
          </Link>
          <Link to="/dashboard/orders" aria-current={isActiveRoute('/dashboard/orders') ? 'page' : undefined} className={sidebarLinkClass('/dashboard/orders')}>
            <span className="sr-only">Manage Orders</span>
            <MdOutlineLocalShipping className="h-6 w-6" />
          </Link>
          <Link to="/dashboard/feedback" aria-label="User feedback" title="User feedback" aria-current={isActiveRoute('/dashboard/feedback') ? 'page' : undefined} className={sidebarLinkClass('/dashboard/feedback')}>
            <span className="sr-only">User feedback</span>
            <FiMessageSquare className="h-6 w-6" />
          </Link>
          <Link to="/dashboard/users/create" aria-label="Create customer account" title="Create customer account" aria-current={isActiveRoute('/dashboard/users/create') ? 'page' : undefined} className={sidebarLinkClass('/dashboard/users/create')}>
            <span className="sr-only">Create customer account</span>
            <FiUserPlus className="h-6 w-6" />
          </Link>
        </nav>
        <div className="inline-flex items-center justify-center h-20 w-20 border-t border-gray-700">
          <Link to="/dashboard/settings" aria-label="Admin settings" title="Admin settings" aria-current={isActiveRoute('/dashboard/settings') ? 'page' : undefined} className={`rounded-lg p-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 ${isActiveRoute('/dashboard/settings') ? 'bg-white text-purple-600' : 'text-gray-400 hover:bg-gray-700 hover:text-white'}`}>
            <span className="sr-only">Settings</span>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </Link>
        </div>
      </div>
    </aside>
    <div className="flex-grow text-gray-800">
      <header className="relative flex h-20 items-center bg-white px-6 sm:px-10">
        <button
          type="button"
          aria-label={isMobileMenuOpen ? 'Close dashboard navigation' : 'Open dashboard navigation'}
          aria-expanded={isMobileMenuOpen}
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          className="relative mr-2 block flex-shrink-0 rounded-full p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-800 focus:bg-gray-100 focus:text-gray-800 sm:hidden"
        >
          <span className="sr-only">Menu</span>
            <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h7" />
          </svg>
        </button>
        <form role="search" onSubmit={handleSearch} className="relative w-full max-w-md sm:-ml-2">
          <label htmlFor="admin-dashboard-search" className="sr-only">Search orders</label>
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="absolute h-6 w-6 mt-2.5 ml-2 text-gray-400">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
          </svg>
          <input
            id="admin-dashboard-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search orders by name, email, or ID"
            className="w-full rounded-lg border-4 border-transparent py-2 pl-10 pr-4 placeholder-gray-400 focus:bg-gray-50"
          />
        </form>
        {isMobileMenuOpen && (
          <nav aria-label="Dashboard navigation" className="absolute left-4 right-4 top-full z-30 space-y-1 rounded-lg border border-gray-200 bg-white p-2 shadow-lg sm:hidden">
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Dashboard</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard/add-new-book" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Add book</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard/manage-books" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Manage books</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard/orders" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Manage orders</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard/feedback" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">User feedback</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard/users/create" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Create customer account</Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/dashboard/settings" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Admin settings</Link>
          </nav>
        )}
        <div className="flex flex-shrink-0 items-center ml-auto">
          <div className="relative" ref={profileMenuRef}>
            <button
              type="button"
              aria-label="Admin profile menu"
              aria-expanded={isProfileMenuOpen}
              aria-controls="admin-profile-menu"
              onClick={() => setIsProfileMenuOpen((isOpen) => !isOpen)}
              className="inline-flex items-center rounded-lg p-2 hover:bg-gray-100 focus:bg-gray-100"
            >
              <span className="sr-only">Admin profile menu</span>
              <span className="hidden md:flex md:flex-col md:items-end md:leading-tight">
                <span className="font-semibold">{adminName}</span>
                <span className="text-sm text-gray-600">Administrator</span>
              </span>
              <span aria-hidden="true" className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 font-semibold text-purple-700">
                {adminName.slice(0, 1).toUpperCase()}
              </span>
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="hidden h-6 w-6 text-gray-400 sm:block">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
            {isProfileMenuOpen && (
              <div id="admin-profile-menu" className="absolute right-0 top-full z-40 mt-2 w-56 rounded-lg border border-gray-200 bg-white p-2 shadow-lg">
                <p className="truncate px-3 py-2 text-sm font-medium text-gray-900">{adminName}</p>
                <Link onClick={() => setIsProfileMenuOpen(false)} to="/dashboard/manage-books" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Manage books</Link>
                <Link onClick={() => setIsProfileMenuOpen(false)} to="/dashboard/orders" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Manage orders</Link>
                <Link onClick={() => setIsProfileMenuOpen(false)} to="/dashboard/settings" className="block rounded px-3 py-2 text-sm text-gray-700 hover:bg-gray-100">Admin settings</Link>
                <button type="button" onClick={handleLogout} className="block w-full rounded px-3 py-2 text-left text-sm text-rose-700 hover:bg-rose-50">Log out</button>
              </div>
            )}
          </div>
          <div className="border-l pl-3 ml-3 space-x-1">
            <button
              type="button"
              title="View orders"
              aria-label="View orders"
              onClick={() => navigate('/dashboard/orders')}
              className="relative rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:bg-gray-100 focus:text-gray-600"
            >
              <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </button>
            <button
            onClick={handleLogout}
            className="relative p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:bg-gray-100 focus:text-gray-600 rounded-full">
              <span className="sr-only">Log out</span>
              <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="h-6 w-6">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
  </svg>
            </button>
          </div>
        </div>
      </header>
      <main className="p-6 sm:p-10 space-y-6 ">
        <div className="flex flex-col space-y-6 md:space-y-0 md:flex-row justify-between">
          <div className="mr-6">
            <h1 className="text-4xl font-semibold mb-2">Dashboard</h1>
            <h2 className="text-gray-600 ml-0.5">Book Store Inventory</h2>
          </div>
          <div className="flex flex-col md:flex-row items-start justify-end -mb-3">
            <Link to="/dashboard/manage-books" className="inline-flex px-5 py-3 text-purple-600 hover:text-purple-700 focus:text-purple-700 hover:bg-purple-100 focus:bg-purple-100 border border-purple-600 rounded-md mb-3">
              <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="flex-shrink-0 h-5 w-5 -ml-1 mt-0.5 mr-2">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              Manage Books
            </Link>
            <Link to="/dashboard/add-new-book" className="inline-flex px-5 py-3 text-white bg-purple-600 hover:bg-purple-700 focus:bg-purple-700 rounded-md ml-6 mb-3">
              <svg aria-hidden="true" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="flex-shrink-0 h-6 w-6 text-white -ml-1 mr-2">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add New Book
            </Link>
          </div>
        </div>
       <Outlet/>
      </main>
    </div>
  </section>
  )
}

export default DashboardLayout