import React, { useState } from 'react';
import { Settings as SettingsIcon, Users, Briefcase } from 'lucide-react';
import UsersSettings from './Users';
import ServiceTypesSettings from './ServiceTypes';

export default function Settings() {
  const [activeTab, setActiveTab] = useState<'users' | 'services'>('users');

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
          <SettingsIcon size={24} className="text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-on-surface uppercase tracking-tight">Configurações</h1>
          <p className="text-on-surface-variant font-medium">Configurações gerais do sistema e módulos adicionais.</p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="w-full lg:w-64 flex shrink-0 flex-col gap-2">
          <button 
            onClick={() => setActiveTab('users')} 
            className={`px-4 py-3 rounded-xl flex items-center gap-3 text-left transition-colors font-bold text-sm ${activeTab === 'users' ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline hover:bg-surface-container text-on-surface-variant'}`}
          >
            <Users size={18} />
            Usuários
          </button>
          <button 
            onClick={() => setActiveTab('services')} 
            className={`px-4 py-3 rounded-xl flex items-center gap-3 text-left transition-colors font-bold text-sm ${activeTab === 'services' ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline hover:bg-surface-container text-on-surface-variant'}`}
          >
            <Briefcase size={18} />
            Tipos de Serviço
          </button>
        </aside>

        <main className="flex-1 bg-surface-container-lowest border border-outline rounded-2xl overflow-hidden min-h-[500px]">
          {activeTab === 'users' && <UsersSettings isEmbedded />}
          {activeTab === 'services' && <ServiceTypesSettings isEmbedded />}
        </main>
      </div>
    </div>
  );
}

