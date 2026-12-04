import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { HiOutlineHeart, HiOutlineShoppingCart } from "react-icons/hi2";
import { IoSearchOutline } from "react-icons/io5";
import { HiOutlineUser } from "react-icons/hi";
import { HiMiniBars3 } from "react-icons/hi2";

import avatarImg from "../assets/avatar.png"
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { navItems } from "../assets/dummydata";

const navigation = [
    {name: "Dashboard", href:"/user-dashboard"},
    {name: "Orders", href:"/orders"},
    {name: "Cart Page", href:"/cart"},
    {name: "Check Out", href:"/checkout"},
]

const Navbar = () => {

    const  [isDropdownOpen, setIsDropdownOpen] = useState(false)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const location = useLocation()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const [searchTerm, setSearchTerm] = useState(searchParams.get("search") || "")
    const cartItems = useSelector(state => state.cart.cartItems);
    const savedBooks = useSelector(state => state.savedBooks.items);
   
    const {currentUser, logout} = useAuth()
    
    const handleLogOut = () => {
        logout()
    }

    useEffect(() => {
        setSearchTerm(searchParams.get("search") || "")
    }, [searchParams])

    const handleSearch = (event) => {
        event.preventDefault()
        const query = searchTerm.trim()
        navigate(query ? `/books?search=${encodeURIComponent(query)}` : "/books")
    }

    const token = localStorage.getItem('token');
  
    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/95 backdrop-blur-xl">
            <nav className="mx-auto flex max-w-screen-2xl items-center justify-between px-4 py-4 lg:px-8">
                <Link to="/" className="group flex items-center gap-3" aria-label="Bookstore home">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#43C6AC] to-[#2B5876] text-white shadow-sm">
                        <span className="text-sm font-bold">B</span>
                    </span>
                    <span className="hidden text-lg font-bold text-slate-900 sm:block">The Bookstore</span>
                </Link>

                <div className="hidden items-center gap-1 lg:flex">
                    {navItems.map((item) => {
                        const Icon = item.icon
                        const isActive = location.pathname === item.path
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? "bg-slate-100 text-[#2B5876]" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`}
                            >
                                <Icon className="h-4 w-4" />
                                {item.name}
                            </Link>
                        )
                    })}
                </div>

                <div className="relative flex items-center gap-2 md:gap-3">
                    <form onSubmit={handleSearch} className="relative hidden sm:block">
                        <button type="submit" aria-label="Search books" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                            <IoSearchOutline className="h-4 w-4" />
                        </button>
                        <input
                            type="search"
                            placeholder="Search books"
                            aria-label="Search books"
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            className="w-44 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition focus:border-[#43C6AC] focus:ring-2 focus:ring-[#43C6AC]/20 lg:w-64"
                        />
                    </form>
                    <div >
                        {
                            currentUser ? <>
                            <button onClick={() => setIsDropdownOpen(!isDropdownOpen)} aria-label="Open account menu">
                                <img src={avatarImg} alt="" className={`size-7 rounded-full ${currentUser ? 'ring-2 ring-blue-500' : ''}`} />
                            </button>
                            {/* show dropdowns */}
                            {
                                isDropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-md z-40">
                                        <ul className="py-2">
                                            {
                                                navigation.map((item) => (
                                                    <li key={item.name} onClick={() => setIsDropdownOpen(false)}>
                                                        <Link to={item.href} className="block px-4 py-2 text-sm hover:bg-gray-100">
                                                            {item.name}
                                                        </Link>
                                                    </li>
                                                ))
                                            }
                                            <li>
                                                <button
                                                onClick={handleLogOut}
                                                className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100">Logout</button>
                                            </li>
                                        </ul>
                                    </div>
                                )
                            }
                            </> : token ?  <Link to="/dashboard" className='border-b-2 border-primary'>Dashboard</Link> : (
                                <Link to="/login"> <HiOutlineUser className="size-6" /></Link>
                            )
                        }
                    </div>
                    
                    <Link
                        to="/saved-books"
                        className="flex items-center gap-1 text-slate-600 transition-colors hover:text-rose-600"
                        aria-label={`Saved books with ${savedBooks.length} items`}
                    >
                        <HiOutlineHeart className="size-6" />
                        {savedBooks.length > 0 && <span className="text-sm font-semibold">{savedBooks.length}</span>}
                    </Link>

                    <Link to="/cart" className="flex items-center rounded-lg bg-[#1A237E] p-2 text-white sm:px-3" aria-label={`Cart with ${cartItems.length} items`}>
                        <HiOutlineShoppingCart className='h-5 w-5' />
                        {
                            cartItems.length > 0 ?  <span className="text-sm font-semibold sm:ml-1">{cartItems.length}</span> :  <span className="text-sm font-semibold sm:ml-1">0</span>
                        }
                        
                       
                    </Link>
                    <button
                        type="button"
                        className="rounded-lg p-2 text-slate-700 lg:hidden"
                        onClick={() => setIsMobileMenuOpen((open) => !open)}
                        aria-expanded={isMobileMenuOpen}
                        aria-label="Toggle navigation"
                    >
                        <HiMiniBars3 className="h-6 w-6" />
                    </button>
                </div>
            </nav>
            {isMobileMenuOpen && (
                <div className="border-t border-slate-100 bg-white px-4 py-3 lg:hidden">
                    <div className="mx-auto grid max-w-screen-2xl gap-1">
                        {navItems.map((item) => {
                            const Icon = item.icon
                            return (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                >
                                    <Icon className="h-5 w-5 text-[#43C6AC]" />
                                    {item.name}
                                </Link>
                            )
                        })}
                    </div>
                </div>
            )}
        </header>
    )
}

export default Navbar;