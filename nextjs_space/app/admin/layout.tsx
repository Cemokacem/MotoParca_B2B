'use client';

import { Header } from '@/components/header';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  BarChart3,
  UserPlus,
  Handshake,
  CheckSquare,
  Mail,
  Zap,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useState } from 'react';

const menuItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/siparisler', label: 'Siparişler', icon: ShoppingCart },
  { href: '/admin/urunler', label: 'Ürünler', icon: Package },
  { href: '/admin/bayiler', label: 'Bayiler', icon: Users },
  { href: '/admin/raporlar', label: 'Raporlar', icon: BarChart3 },
];

const crmItems = [
  { href: '/admin/crm/leads', label: 'Müşteri Adayları', icon: UserPlus },
  { href: '/admin/crm/deals', label: 'Anlaşmalar', icon: Handshake },
  { href: '/admin/crm/gorevler', label: 'Görevler', icon: CheckSquare },
  { href: '/admin/crm/mesajlar', label: 'İletişim Merkezi', icon: Mail },
  { href: '/admin/crm/otomasyon', label: 'Otomasyon', icon: Zap },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [crmOpen, setCrmOpen] = useState(pathname.includes('/crm'));

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-[calc(100vh-64px)] bg-white border-r border-gray-200 hidden lg:block">
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </Link>
              );
            })}

            {/* CRM Section */}
            <div className="pt-4 mt-4 border-t border-gray-200">
              <button
                onClick={() => setCrmOpen(!crmOpen)}
                className="flex items-center justify-between w-full px-3 py-2 text-sm font-semibold text-gray-900"
              >
                <span className="flex items-center gap-2">
                  <span className="text-blue-600">CRM</span>
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">Yeni</span>
                </span>
                {crmOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
              
              {crmOpen && (
                <div className="mt-1 ml-2 space-y-1">
                  {crmItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                          isActive 
                            ? 'bg-blue-50 text-blue-700 font-medium' 
                            : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
