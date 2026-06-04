'use client';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  Search, Menu, X, ChevronDown, LogOut, LayoutDashboard,
  BookMarked, GraduationCap, Settings, Heart, Video, Wallet,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getInitials } from '@/lib/utils';
import NavbarSearch from '@/components/NavbarSearch';

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isHome = pathname === '/';
  const transparent = isHome && !scrolled;
  const linkClass = 'px-3 py-1.5 text-sm font-medium rounded-lg transition-colors text-[#334155] hover:text-[#0F172A] hover:bg-[#F1F5F9]';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node))
        setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/courses?q=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    setUserMenuOpen(false);
    setMenuOpen(false);
    await logout();
    router.push('/');
  };

  const dashboardLink =
    user?.role === 'admin' ? '/admin' : user?.role === 'instructor' ? '/instructor' : '/dashboard';
  const dashboardLabel = user?.role === 'admin' ? 'Admin Panel' : 'Dashboard';

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${transparent ? 'bg-transparent border-transparent' : 'bg-white/70 backdrop-blur-xl border-b border-gray-100/50 shadow-[0_1px_3px_rgba(0,0,0,0.04)]'}`}>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex items-center h-16 gap-3 lg:gap-5">
          {/* Logo */}
          <Link href="/" className="shrink-0">
            <Image
              src="/coursiologoh.png"
              width={120}
              height={40}
              alt="Coursio"
              className="rounded-lg"
            />
          </Link>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-6">
            <NavbarSearch />
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-1.5 ml-auto">
            {user ? (
              <>
                {user.role === 'student' && (
                  <>
                    <Link href="/my-courses" className={linkClass}>
                      My Learning
                    </Link>
                    <Link href="/meetings" className={linkClass}>
                      <span className="flex items-center gap-1"><Video className="w-3.5 h-3.5" /> Meetings</span>
                    </Link>
                    <Link
                      href="/wishlist"
                      className="p-2 rounded-lg transition-colors text-[#0F172A] hover:text-[#1A65E0] hover:bg-[#F1F5F9]"
                    >
                      <Heart className="w-5 h-5" />
                    </Link>
                  </>
                )}
                {user.role === 'admin' && (
                  <Link href="/admin" className={linkClass}>
                    Admin
                  </Link>
                )}

                {/* Categories */}
                <Link href="/courses" className={`flex items-center gap-1 ${linkClass}`}>
                  Categories
                  <ChevronDown className="w-3.5 h-3.5" />
                </Link>

                {/* Teach / Teaching */}
                {user.role === 'student' && (
                  <Link href="/become-instructor" className={linkClass}>
                    Teach
                  </Link>
                )}
                {user.role === 'instructor' && (
                  <>
                    <Link href="/instructor" className={linkClass}>
                      Teaching
                    </Link>
                    <Link href="/instructor/earnings" className={linkClass}>
                      Earnings
                    </Link>
                    <Link href="/instructor/meetings" className={linkClass}>
                      <span className="flex items-center gap-1"><Video className="w-3.5 h-3.5" /> Meetings</span>
                    </Link>
                  </>
                )}

                <div className="w-px h-6 mx-1 bg-[#E5E7EB]" />

                {/* User dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1 pr-2 rounded-lg transition-colors hover:bg-[#F1F5F9]"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold">
                        {getInitials(user.name)}
                      </div>
                    )}
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 text-[#94A3B8] ${userMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.97 }}
                        transition={{ duration: 0.12, ease: 'easeOut' }}
                        className="absolute right-0 mt-1.5 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50"
                      >
                        <div className="px-4 py-3 border-b border-gray-100">
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {user.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        <div className="py-1">
                          <Link
                            href={dashboardLink}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <LayoutDashboard className="w-4 h-4 text-gray-400" />
                            {dashboardLabel}
                          </Link>
                          {user.role === 'student' && (
                            <>
                              <Link
                                href="/my-courses"
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <GraduationCap className="w-4 h-4 text-gray-400" />
                                My Courses
                              </Link>
                              <Link
                                href="/meetings"
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Video className="w-4 h-4 text-gray-400" />
                                Meetings
                              </Link>
                              <Link
                                href="/wishlist"
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Heart className="w-4 h-4 text-gray-400" />
                                Wishlist
                              </Link>
                            </>
                          )}
                          {user.role === 'instructor' && (
                            <>
                              <Link
                                href="/instructor/courses"
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <BookMarked className="w-4 h-4 text-gray-400" />
                                My Courses
                              </Link>
                              <Link
                                href="/instructor/earnings"
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Wallet className="w-4 h-4 text-gray-400" />
                                Earnings & Payouts
                              </Link>
                              <Link
                                href="/instructor/meetings"
                                className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => setUserMenuOpen(false)}
                              >
                                <Video className="w-4 h-4 text-gray-400" />
                                Meetings
                              </Link>
                            </>
                          )}
                          <Link
                            href="/profile"
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                            onClick={() => setUserMenuOpen(false)}
                          >
                            <Settings className="w-4 h-4 text-gray-400" />
                            Settings
                          </Link>
                        </div>
                        <div className="border-t border-gray-100 py-1">
                          <button
                            onClick={handleLogout}
                            className="flex items-center gap-2.5 w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                          >
                            <LogOut className="w-4 h-4 text-gray-400" />
                            Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1 ml-1">
                <Link href="/courses" className={linkClass}>Courses</Link>
                <Link href="/learning-paths" className={linkClass}>Learning Paths</Link>
                <Link href="/instructors" className={linkClass}>Instructors</Link>
                <Link href="/verify" className={linkClass}>Verify Certificate</Link>
                <Link href="/contact" className={linkClass}>Enterprise</Link>
                <div className="w-px h-6 mx-2 bg-[#E5E7EB]" />
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-semibold rounded-xl transition-colors text-[#0F172A] hover:bg-[#F1F5F9]"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-5 py-2 text-sm font-semibold text-white rounded-xl bg-[#0F172A] hover:bg-[#1E293B] transition-colors"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 -mr-1 rounded-lg transition-colors ml-auto hover:bg-[#F1F5F9]"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <X className="w-5 h-5 text-[#0F172A]" />
            ) : (
              <Menu className="w-5 h-5 text-[#0F172A]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="md:hidden overflow-hidden border-t border-gray-100 bg-white"
          >
            <div className="px-4 py-4 space-y-1">
              <form onSubmit={handleSearch} className="mb-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search courses..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1E73FF]/20 focus:border-[#1E73FF]"
                  />
                </div>
              </form>

              <Link
                href="/courses"
                className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                onClick={() => setMenuOpen(false)}
              >
                Explore Courses
              </Link>
              {(!user || user.role === 'student') && (
                <Link
                  href="/teach"
                  className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMenuOpen(false)}
                >
                  Teach on Coursio
                </Link>
              )}
              {user?.role === 'instructor' && (
                <Link
                  href="/instructor/meetings"
                  className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                  onClick={() => setMenuOpen(false)}
                >
                  Meetings
                </Link>
              )}

              {user ? (
                <>
                  <Link
                    href={dashboardLink}
                    className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                    onClick={() => setMenuOpen(false)}
                  >
                    {dashboardLabel}
                  </Link>
                  {user.role === 'student' && (
                    <>
                      <Link
                        href="/my-courses"
                        className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                        onClick={() => setMenuOpen(false)}
                      >
                        My Learning
                      </Link>
                      <Link
                        href="/meetings"
                        className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                        onClick={() => setMenuOpen(false)}
                      >
                        Meetings
                      </Link>
                      <Link
                        href="/wishlist"
                        className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                        onClick={() => setMenuOpen(false)}
                      >
                        Wishlist
                      </Link>
                    </>
                  )}
                  <Link
                    href="/profile"
                    className="block px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
                    onClick={() => setMenuOpen(false)}
                  >
                    Settings
                  </Link>
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <div className="flex items-center gap-3 px-3 py-2">
                      {user.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-[#0F172A] text-white flex items-center justify-center text-xs font-semibold">
                          {getInitials(user.name)}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="w-full px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg text-left"
                    >
                      Sign out
                    </button>
                  </div>
                </>
              ) : (
                <div className="border-t border-gray-100 mt-2 pt-3 flex gap-2">
                  <Link href="/login" className="flex-1" onClick={() => setMenuOpen(false)}>
                    <button className="w-full py-2.5 text-sm font-semibold text-[#0F172A] border border-[#E5E7EB] rounded-lg hover:bg-[#F1F5F9] transition-colors">
                      Login
                    </button>
                  </Link>
                  <Link href="/register" className="flex-1" onClick={() => setMenuOpen(false)}>
                    <button
                      className="w-full py-2.5 text-sm font-semibold text-white rounded-lg hover:opacity-90"
                      style={{ background: '#0F172A' }}
                    >
                      Get Started
                    </button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
