'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Package, ShoppingCart, User, LogOut, ChevronDown, Settings, Bell } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useState, useRef, useEffect } from 'react';

export function Header() {
  const { data: session } = useSession() || {};
  const itemCount = useCartStore((state) => state.getItemCount());
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isAdmin = (session?.user as any)?.role === 'ADMIN';
  const companyName = (session?.user as any)?.companyName;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/giris' });
  };

  return (
    <header className="sap-header sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            href={isAdmin ? '/admin' : '/bayi'}
            className="flex items-center gap-2 text-white"
          >
            <Package className="w-8 h-8" />
            <span className="text-xl font-bold">MotoParça B2B</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {isAdmin ? (
              <>
                <Link
                  href="/admin"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/admin/siparisler"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Siparişler
                </Link>
                <Link
                  href="/admin/urunler"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Ürünler
                </Link>
                <Link
                  href="/admin/bayiler"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Bayiler
                </Link>
                <Link
                  href="/admin/raporlar"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Raporlar
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/bayi"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Dashboard
                </Link>
                <Link
                  href="/bayi/urunler"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Ürünler
                </Link>
                <Link
                  href="/bayi/siparislerim"
                  className="px-4 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  Siparişlerim
                </Link>
              </>
            )}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* Cart - only for dealers */}
            {!isAdmin && (
              <Link
                href="/bayi/sepet"
                className="relative p-2 text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <ShoppingCart className="w-6 h-6" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                    {itemCount}
                  </span>
                )}
              </Link>
            )}

            {/* User dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-sm font-medium">{session?.user?.name ?? 'Kullanıcı'}</p>
                  <p className="text-xs text-white/70">
                    {isAdmin ? 'Admin' : companyName ?? 'Bayi'}
                  </p>
                </div>
                <ChevronDown className="w-4 h-4" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-100 py-2 z-50">
                  <div className="px-4 py-2 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{session?.user?.name}</p>
                    <p className="text-sm text-gray-500">{session?.user?.email}</p>
                  </div>
                  {!isAdmin && (
                    <Link
                      href="/bayi/profil"
                      className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Settings className="w-4 h-4" />
                      Profil Ayarları
                    </Link>
                  )}
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors w-full"
                  >
                    <LogOut className="w-4 h-4" />
                    Çıkış Yap
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
