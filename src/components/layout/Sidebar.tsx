import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, Truck, Wrench, Settings, LogOut, Car, Users, Briefcase } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/manutencao', icon: ClipboardList, label: 'Painel de Controle' },
    { to: '/veiculos', icon: Truck, label: 'Veículos' },
    { to: '/mecanicos', icon: Wrench, label: 'Mecânicos' },
    { to: '/historico', icon: ClipboardList, label: 'Histórico' },
    { to: '/tipos-servicos', icon: Briefcase, label: 'Tipos de Serviço' },
    { to: '/usuarios', icon: Users, label: 'Usuários' }
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] border-r border-outline bg-surface-container-lowest flex flex-col z-50">
      <div className="p-6 flex items-center gap-3">
        <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center text-on-primary">
          <Car size={16} />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-on-surface -ml-1">FleetLogic</h1>
        </div>
      </div>

      <nav className="flex-1 px-3 py-2 flex flex-col gap-0.5 overflow-y-auto font-sans">
        <div className="label-caps px-3 mb-2 mt-4 text-[10px]">Platform</div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                isActive
                  ? 'nav-item-active'
                  : 'text-on-surface hover:bg-surface-container-low'
              }`
            }
          >
            <item.icon size={18} />
            <span className="text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-outline flex flex-col gap-1">
        <NavLink to="/configuracoes" className={({ isActive }) => `flex items-center gap-3 px-3 py-2 transition-colors w-full text-left rounded-lg group ${isActive ? 'nav-item-active' : 'text-on-surface hover:bg-surface-container-low'}`}>
          <Settings size={18} className="text-on-surface-variant group-hover:text-primary" />
          <span className="text-sm">Configurações</span>
        </NavLink>
      </div>
    </aside>
  );
}
