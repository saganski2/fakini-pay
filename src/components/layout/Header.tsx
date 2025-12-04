'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bell, Search, User, Settings, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/transacoes': 'Transações',
  '/liquidacoes': 'Liquidações',
  '/clientes': 'Clientes',
  '/credenciamento': 'Credenciamento',
  '/protocolos': 'Protocolos',
  '/equipamentos': 'Equipamentos',
  '/cestas': 'Cestas de Tarifas',
  '/canais': 'Canais',
  '/webhooks': 'Webhooks',
};

export function Header() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const currentTitle = pageTitles[pathname] || 'Fakini Pay';

  return (
    <header className="h-16 bg-fakini-darker/80 backdrop-blur-lg border-b border-fakini-border fixed top-0 right-0 left-64 z-30">
      <div className="h-full flex items-center justify-between px-6">
        {/* Left side - Title */}
        <div>
          <h1 className="text-xl font-semibold text-white">{currentTitle}</h1>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar..."
              className="w-64 pl-10 pr-4 py-2 rounded-lg bg-fakini-card border border-fakini-border text-sm text-white placeholder-gray-500 focus:outline-none focus:border-neon-blue/50"
            />
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-fakini-card transition-colors">
            <Bell className="h-5 w-5 text-gray-400" />
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-neon-blue" />
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-lg hover:bg-fakini-card transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-neon-blue to-neon-green flex items-center justify-center">
                <User className="h-4 w-4 text-fakini-black" />
              </div>
              <div className="text-left hidden md:block">
                <p className="text-sm font-medium text-white">
                  {user?.name || 'Administrador'}
                </p>
                <p className="text-xs text-gray-500">
                  {user?.email || 'admin@fakinipay.com'}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-gray-500" />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 rounded-lg bg-fakini-card border border-fakini-border shadow-lg py-1 animate-fade-in">
                <a
                  href="#"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-fakini-muted hover:text-white"
                >
                  <User className="h-4 w-4" />
                  Meu Perfil
                </a>
                <a
                  href="#"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-fakini-muted hover:text-white"
                >
                  <Settings className="h-4 w-4" />
                  Configurações
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
