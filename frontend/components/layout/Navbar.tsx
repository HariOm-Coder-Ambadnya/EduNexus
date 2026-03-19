'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, signOut } from '@/lib/firebase';
import { useAuthStore } from '@/store/authStore';
import { getInitials } from '@/lib/utils';
import toast from 'react-hot-toast';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/semester', label: 'Semesters' },
  { href: '/search', label: 'Search' },
  { href: '/upload', label: 'Upload' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    await signOut(auth);
    toast.success('Signed out');
    router.push('/auth/login');
  };

  if (!user) return null;

  return (
    <>
      <motion.nav
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-black/80 backdrop-blur-2xl border-b border-white/[0.06]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3 group">
            <div className="w-8 h-8 border border-white/20 flex items-center justify-center group-hover:border-white/50 transition-all duration-300">
              <div className="w-3 h-3 bg-white group-hover:scale-110 transition-transform duration-300" />
            </div>
            <span className="font-display font-semibold text-base tracking-wide text-white/90 group-hover:text-white transition-colors hidden sm:block">
              Monochrome
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-sm ${
                  pathname === link.href
                    ? 'text-white'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {pathname === link.href && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-white/[0.06] rounded-sm"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            ))}
            {user.role === 'ADMIN' && (
              <Link
                href="/admin/dashboard"
                className={`relative px-4 py-2 text-sm font-medium transition-all duration-200 rounded-sm ${
                  pathname.startsWith('/admin')
                    ? 'text-white'
                    : 'text-white/40 hover:text-white/80'
                }`}
              >
                {pathname.startsWith('/admin') && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-white/[0.06] rounded-sm"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <span className="relative z-10">Admin</span>
              </Link>
            )}
          </div>

          {/* Right: Profile */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-xs font-semibold bg-white/5 hover:bg-white/10 hover:border-white/30 transition-all duration-200 font-mono"
              >
                {getInitials(user.displayName, user.email)}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-12 w-56 glass rounded-lg p-2 shadow-2xl"
                  >
                    <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                      <p className="text-xs text-white/40 truncate">{user.email}</p>
                      <span className="text-[10px] font-mono text-white/25 uppercase tracking-widest">
                        {user.role}
                      </span>
                    </div>
                    <Link
                      href="/upload"
                      className="block px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/[0.06] rounded-md transition-all"
                    >
                      My Uploads
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-3 py-2 text-sm text-white/60 hover:text-white hover:bg-white/[0.06] rounded-md transition-all"
                    >
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5"
            >
              <motion.span
                animate={{ rotate: menuOpen ? 45 : 0, y: menuOpen ? 6 : 0 }}
                className="block w-5 h-px bg-white/60"
              />
              <motion.span
                animate={{ opacity: menuOpen ? 0 : 1 }}
                className="block w-5 h-px bg-white/60"
              />
              <motion.span
                animate={{ rotate: menuOpen ? -45 : 0, y: menuOpen ? -6 : 0 }}
                className="block w-5 h-px bg-white/60"
              />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
            className="fixed inset-0 z-40 bg-black/95 backdrop-blur-3xl flex flex-col pt-24 px-8 md:hidden"
          >
            {[...navLinks, ...(user.role === 'ADMIN' ? [{ href: '/admin/dashboard', label: 'Admin' }] : [])].map(
              (link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                >
                  <Link
                    href={link.href}
                    className="block py-4 text-3xl font-display font-semibold text-white/60 hover:text-white transition-colors border-b border-white/[0.05]"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              )
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop close */}
      {(profileOpen || menuOpen) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => { setProfileOpen(false); setMenuOpen(false); }}
        />
      )}
    </>
  );
}
