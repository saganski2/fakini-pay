'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Logo } from './Logo';
import {
  LayoutDashboard,
  CreditCard,
  Wallet,
  UserPlus,
  FileText,
  Box,
  Settings,
  Users,
  Webhook,
  Tag,
  Building,
  LogOut,
} from 'lucide-react';
import { useAuthStore } from '@/store';

const menuItems = [
  {
    title: 'Principal',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Transações', href: '/transacoes', icon: CreditCard },
      { label: 'Liquidações', href: '/liquidacoes', icon: Wallet },
    ],
  },
  {
    title: 'Gestão',
    items: [
      { label: 'Clientes', href: '/clientes', icon: Users },
      { label: 'Credenciamento', href: '/credenciamento', icon: UserPlus },
      { label: 'Protocolos', href: '/protocolos', icon: FileText },
    ],
  },
  {
    title: 'Configurações',
    items: [
      { label: 'Equipamentos', href: '/equipamentos', icon: Box },
      { label: 'Cestas de Tarifas', href: '/cestas', icon: Tag },
      { label: 'Canais', href: '/canais', icon: Building },
      { label: 'Webhooks', href: '/webhooks', icon: Webhook },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuthStore();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 bg-fakini-darker border-r border-fakini-border">
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 border-b border-fakini-border">
          <Link href="/dashboard">
            <Logo size="md" />
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3">
          {menuItems.map((group) => (
            <div key={group.title} className="mb-6">
              <h3 className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {group.title}
              </h3>
              <ul className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  const Icon = item.icon;

                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                          'transition-all duration-200',
                          isActive
                            ? 'bg-neon-blue/10 text-neon-blue border border-neon-blue/20'
                            : 'text-gray-400 hover:text-white hover:bg-fakini-card'
                        )}
                      >
                        <Icon className={cn('h-5 w-5', isActive && 'text-neon-blue')} />
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-fakini-border">
          <button
            onClick={() => logout()}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-5 w-5" />
            Sair
          </button>
        </div>
      </div>
    </aside>
  );
}
