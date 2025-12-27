"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signIn, signOut } from "next-auth/react";
import { Search, Bell, Menu, X } from 'lucide-react'; // Added Menu, X
import SearchOverlay from './SearchOverlay';

const Navbar = () => {
  const { data: session } = useSession();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // New State
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Movies", href: "/?category=movies" },
    { name: "TV Shows", href: "/?category=tv" },
    { name: "Request", href: "/requests" },
    { name: "Explore", href: "/explore" }
  ];

  return (
    <>
      <header
        style={{
          position: 'fixed', top: 0, width: '100%', zIndex: 1000, height: '70px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', 
          padding: '0 4%', transition: 'background-color 0.4s ease',
          backgroundColor: isScrolled || isMobileMenuOpen ? 'rgba(20, 20, 20, 0.95)' : 'transparent',
          backdropFilter: isScrolled ? 'blur(10px)' : 'none',
        }}
      >
        {/* LEFT: Logo & Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '40px' }}>
          
          {/* 1. Mobile Menu Toggle (Visible only on Mobile) */}
          <div className="mobile-only" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X color="white" /> : <Menu color="white" />}
          </div>

          <Link href="/" style={{ textDecoration: 'none' }}>
             <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: '800', color: '#e50914', letterSpacing: '1px' }}>
               STREAM<span style={{ color: 'white' }}>FLIX</span>
             </h1>
          </Link>

          {/* 2. Desktop Navigation (Hidden on Mobile) */}
          <nav className="desktop-only" style={{ gap: '20px' }}>
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link key={link.name} href={link.href} style={{
                    textDecoration: 'none', color: isActive ? 'white' : '#b3b3b3',
                    fontWeight: isActive ? '700' : '500', fontSize: '0.9rem', transition: 'color 0.3s'
                  }}>
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* RIGHT: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          
          {/* Search Icon (Simplified for Mobile) */}
          <div onClick={() => setIsSearchOpen(true)} style={{ cursor: 'pointer' }}>
             <Search size={22} color="white" />
          </div>

          {/* Auth */}
          {session ? (
            <div style={{ cursor: 'pointer' }} onClick={() => signOut()}>
              <img src={session.user.image} alt="User" style={{ width: '30px', height: '30px', borderRadius: '4px' }} />
            </div>
          ) : (
            <button 
              onClick={() => signIn('google')} 
              style={{ backgroundColor: '#e50914', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', fontSize: '0.85rem' }}
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* --- MOBILE DROPDOWN MENU --- */}
      {isMobileMenuOpen && (
        <div style={{
          position: 'fixed', top: '70px', left: 0, width: '100%', 
          backgroundColor: '#141414', zIndex: 999, padding: '20px',
          borderBottom: '1px solid #333', animation: 'slideDown 0.3s ease'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {navLinks.map((link) => (
              <Link 
                key={link.name} href={link.href} 
                onClick={() => setIsMobileMenuOpen(false)} // Close menu on click
                style={{ color: 'white', fontSize: '1.2rem', textDecoration: 'none', borderBottom: '1px solid #222', paddingBottom: '10px' }}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
};

export default Navbar;