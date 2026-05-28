import React, { useState, useRef, useEffect } from 'react';
import { Search, Plus, Car, LayoutDashboard, ClipboardList, Truck, Wrench, Settings, LogOut, Check, X, Info, AlertTriangle, AlertCircle, FileText, Maximize, Users, Briefcase } from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';

export default function TopAppBar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/manutencao', icon: ClipboardList, label: 'Painel' },
    { to: '/veiculos', icon: Truck, label: 'Veículos' },
    { to: '/mecanicos', icon: Wrench, label: 'Mecânicos' },
    { to: '/historico', icon: FileText, label: 'Histórico' },
    { to: '/tipos-servicos', icon: Briefcase, label: 'Serviços' },
    { to: '/usuarios', icon: Users, label: 'Usuários' },
  ];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const handleOpenNewOS = () => {
    if (location.pathname !== '/manutencao') {
      navigate('/manutencao');
      // Small delay to ensure component is mounted and listener is active
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('open-new-os-modal'));
      }, 100);
    } else {
      window.dispatchEvent(new CustomEvent('open-new-os-modal'));
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-surface-container-lowest border-b border-outline z-40 flex justify-between items-center px-8 w-full">
      <div className="flex items-center gap-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-on-primary">
            <Car size={18} />
          </div>
        </div>

        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-150 text-sm font-medium ${
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                }`
              }
            >
              <item.icon size={18} />
              <span className="hidden lg:inline">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-3">
        {location.pathname === '/manutencao' && (
          <button 
            onClick={handleOpenNewOS}
            className="flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-lg hover:brightness-110 transition-all shadow-md text-xs font-bold mr-2"
          >
            <Plus size={16} /> NOVA OS
          </button>
        )}

        <div className="relative mr-2 hidden xl:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Pesquisar..." 
            className="pl-9 pr-4 py-1.5 bg-gray-100 border-none rounded-full text-xs focus:ring-2 focus:ring-primary/20 w-32 transition-all focus:w-48 outline-none"
          />
        </div>

        <div className="flex items-center gap-3 ml-2 relative border-l border-gray-100 pl-4" ref={profileRef}>
            {user && (
              <div className="flex items-center gap-2.5 mr-1 bg-surface-container-low border border-outline px-3 py-1.5 rounded-xl hidden md:flex hover:bg-surface-container-high transition-colors">
                <div className="text-right">
                  <p className="text-[11px] font-black text-on-surface leading-tight truncate max-w-[120px]">{user.displayName || 'Operador'}</p>
                  <span className="text-[8px] font-black bg-primary/10 text-primary px-1 pb-0.5 rounded uppercase tracking-widest">{user.role || 'Admin'}</span>
                </div>
                <button 
                  onClick={logout}
                  className="p-1.5 bg-error/10 hover:bg-error/20 text-error rounded-lg transition-colors flex items-center justify-center shrink-0"
                  title="Sair / Trocar de Operador"
                >
                  <LogOut size={13} />
                </button>
              </div>
            )}

            <button 
              onClick={toggleFullscreen}
              className="p-2 text-on-surface-variant hover:text-primary hover:bg-primary/5 rounded-lg transition-all border border-outline"
              title="Tela Inteira"
            >
              <Maximize size={16} />
            </button>
            <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="w-8 h-8 rounded-full bg-surface-container-highest border-2 border-primary/20 p-0.5 relative group outline-none">
              <img 
                src={user?.photoURL || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop"} 
                alt="Avatar"
                className="w-full h-full object-cover rounded-full group-hover:brightness-90 transition-all"
              />
            </button>

            <AnimatePresence>
              {isProfileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute right-0 top-full mt-2 w-48 bg-surface-container-lowest rounded-xl shadow-xl border border-outline overflow-hidden origin-top-right z-50 flex flex-col"
                >
                  <div className="p-3 border-b border-outline">
                    <p className="text-sm font-bold text-on-surface truncate">{user?.displayName || 'Usuário'}</p>
                    <p className="text-[10px] text-on-surface-variant truncate">{user?.email || ''}</p>
                  </div>
                  <div className="p-1.5 flex flex-col">
                    <button className="flex items-center gap-2 px-3 py-2 text-sm text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors text-left" onClick={() => setIsProfileOpen(false)}>
                      <Settings size={16} /> Configurações
                    </button>
                    <button 
                      onClick={() => { setIsProfileOpen(false); logout(); }}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-error hover:bg-error/10 rounded-lg transition-colors text-left mt-1"
                    >
                      <LogOut size={16} /> Sair
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
    </header>
  );
}
