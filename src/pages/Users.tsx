import React, { useState } from 'react';
import { Users as UsersIcon, Wrench, Trash2, Shield, Lock, User, CheckCircle2, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { useSystemUsers } from '../context/UserContext';
import { SystemUser } from '../types';

export default function Users({ isEmbedded = false }: { isEmbedded?: boolean }) {
  const { users, addUser, updateUser, deleteUser } = useSystemUsers();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<SystemUser>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUser, setNewUser] = useState<Partial<SystemUser>>({ role: 'Viewer', status: 'Ativo', password: '' });
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});

  const handleEdit = (user: SystemUser) => {
    setEditingId(user.id);
    setEditForm(user);
  };

  const handleSave = async (id: string) => {
    await updateUser(id, editForm);
    setEditingId(null);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newUser.name) {
      // Auto-generate consistent email using the user name for system integrity
      const generatedEmail = `${newUser.name.toLowerCase().trim().replace(/\s+/g, '.')}@oficina.com`;
      await addUser({
        ...newUser,
        email: generatedEmail,
        password: newUser.password || '123456'
      } as Omit<SystemUser, 'id'>);
      setShowAddForm(false);
      setNewUser({ role: 'Viewer', status: 'Ativo', password: '' });
    }
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const Container = isEmbedded 
    ? ({ children }: { children: React.ReactNode }) => <div className="p-6 h-full flex flex-col">{children}</div> 
    : ({ children }: { children: React.ReactNode }) => <div className="p-8 max-w-7xl mx-auto space-y-6">{children}</div>;

  return (
    <Container>
      {!isEmbedded && (
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
            <UsersIcon size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-on-surface uppercase tracking-tight">Usuários do Sistema</h1>
            <p className="text-on-surface-variant font-medium font-sans">Gerencie o controle de acesso, perfis e credenciais de segurança.</p>
          </div>
        </div>
      )}

      <div className={isEmbedded ? "flex-1" : "bg-surface-container-lowest border border-outline rounded-3xl p-6 md:p-8 min-h-[500px]"}>
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-lg font-black text-on-surface uppercase tracking-tight">Lista de Operadores</h2>
            <p className="text-xs font-semibold text-on-surface-variant mt-0.5">Usuários com acesso ativo ou inativo.</p>
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-primary text-on-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-sm"
          >
            <UsersIcon size={18} /> Adicionar Usuário
          </button>
        </div>
        
        {showAddForm && (
          <div className="bg-surface-container-low border border-primary/30 p-6 rounded-2xl mb-8 shadow-sm">
            <div className="flex items-center gap-2 pb-4 border-b border-outline/50 mb-6">
              <Shield size={18} className="text-primary" />
              <h3 className="text-sm font-black text-on-surface uppercase tracking-wider">Novo Usuário</h3>
            </div>
            
            <form onSubmit={handleAdd} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                {/* Nome */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                    <User size={13} className="text-primary" /> Nome do Usuário
                  </label>
                  <input 
                    type="text" 
                    required
                    className="bg-surface-container-lowest p-3 rounded-xl border border-outline text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                    value={newUser.name || ''} 
                    onChange={e => setNewUser({...newUser, name: e.target.value})} 
                    placeholder="Ex: João Silva" 
                  />
                </div>

                {/* Senha */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                    <Lock size={13} className="text-primary" /> Senha de Acesso
                  </label>
                  <input 
                    type="password" 
                    required
                    className="bg-surface-container-lowest p-3 rounded-xl border border-outline text-sm font-mono text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/40" 
                    value={newUser.password || ''} 
                    onChange={e => setNewUser({...newUser, password: e.target.value})} 
                    placeholder="••••••••" 
                  />
                </div>

                {/* Função (Papel / Role) */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                    <Shield size={13} className="text-primary" /> Função (Papel)
                  </label>
                  <select 
                    className="bg-surface-container-lowest p-3 rounded-xl border border-outline text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                    value={newUser.role || 'Viewer'} 
                    onChange={e => setNewUser({...newUser, role: e.target.value as any})}
                  >
                    <option value="Admin">Administrador (Admin)</option>
                    <option value="Manager">Gerente (Manager)</option>
                    <option value="Viewer">Visualizador (Viewer)</option>
                  </select>
                </div>

                {/* Status */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider flex items-center gap-1.5">
                    Status da Conta
                  </label>
                  <select 
                    className="bg-surface-container-lowest p-3 rounded-xl border border-outline text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" 
                    value={newUser.status || 'Ativo'} 
                    onChange={e => setNewUser({...newUser, status: e.target.value as any})}
                  >
                    <option value="Ativo">Ativo / Liberado</option>
                    <option value="Inativo">Inativo / Bloqueado</option>
                  </select>
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-outline/50">
                <button 
                  type="button" 
                  onClick={() => setShowAddForm(false)} 
                  className="px-5 py-2.5 text-sm font-bold text-on-surface hover:bg-surface-container border border-outline rounded-xl transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-6 py-2.5 text-sm font-bold bg-primary text-on-primary rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2 shadow-sm"
                >
                  <CheckCircle2 size={16} /> Salvar Usuário
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="bg-surface-container-lowest border border-outline rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-container-low border-b border-outline">
              <tr>
                <th className="p-4 font-bold text-on-surface-variant uppercase tracking-wider text-xs">Nome</th>
                <th className="p-4 font-bold text-on-surface-variant uppercase tracking-wider text-xs">Senha</th>
                <th className="p-4 font-bold text-on-surface-variant uppercase tracking-wider text-xs">Função</th>
                <th className="p-4 font-bold text-on-surface-variant uppercase tracking-wider text-xs">Status</th>
                <th className="p-4 font-bold text-on-surface-variant uppercase tracking-wider text-xs text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-on-surface-variant font-medium">
                    Nenhum usuário operador cadastrado no sistema.
                  </td>
                </tr>
              ) : (
                users.map(u => (
                  <tr key={u.id} className="hover:bg-surface-container-low/30 transition-colors">
                    {editingId === u.id ? (
                      <>
                        <td className="p-4 text-on-surface font-medium">
                          <input 
                            type="text" 
                            className="bg-surface-container p-2.5 rounded-xl border border-outline text-sm w-full font-medium" 
                            value={editForm.name || ''} 
                            onChange={e => setEditForm({...editForm, name: e.target.value})} 
                          />
                        </td>
                        <td className="p-4 text-on-surface">
                          <input 
                            type="text" 
                            className="bg-surface-container p-2.5 rounded-xl border border-outline text-sm font-mono w-full" 
                            value={editForm.password || ''} 
                            placeholder="Nova Senha"
                            onChange={e => setEditForm({...editForm, password: e.target.value})} 
                          />
                        </td>
                        <td className="p-4">
                          <select 
                            className="bg-surface-container p-2.5 rounded-xl border border-outline text-sm font-semibold w-full" 
                            value={editForm.role || 'Viewer'} 
                            onChange={e => setEditForm({...editForm, role: e.target.value as any})}
                          >
                            <option value="Admin">Admin</option>
                            <option value="Manager">Manager</option>
                            <option value="Viewer">Viewer</option>
                          </select>
                        </td>
                        <td className="p-4">
                          <select 
                            className="bg-surface-container p-2.5 rounded-xl border border-outline text-sm font-semibold w-full" 
                            value={editForm.status || 'Ativo'} 
                            onChange={e => setEditForm({...editForm, status: e.target.value as any})}
                          >
                            <option value="Ativo">Ativo</option>
                            <option value="Inativo">Inativo</option>
                          </select>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleSave(u.id)} 
                              className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold hover:bg-primary/95 transition-all"
                            >
                              Salvar
                            </button>
                            <button 
                              onClick={() => setEditingId(null)} 
                              className="px-4 py-2 border border-outline rounded-xl text-xs font-bold hover:bg-surface-container transition-all"
                            >
                              Cancelar
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-4 text-on-surface font-semibold flex flex-col">
                          <span>{u.name}</span>
                          <span className="text-[10px] font-mono text-on-surface-variant/60">{u.email}</span>
                        </td>
                        <td className="p-4 text-on-surface font-mono text-sm">
                          <div className="flex items-center gap-2">
                            <span>{showPasswordMap[u.id] ? (u.password || '123456') : '••••••••'}</span>
                            <button 
                              onClick={() => togglePasswordVisibility(u.id)}
                              className="p-1 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors"
                            >
                              {showPasswordMap[u.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                            </button>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="bg-surface-container-high px-2.5 py-1 rounded-lg text-xs font-black text-on-surface uppercase tracking-wider w-max block">
                            {u.role === 'Admin' ? '🛠️ Admin' : u.role === 'Manager' ? '💼 Manager' : '👁️ Viewer'}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider w-max block ${
                            u.status === 'Ativo' 
                              ? 'bg-status-preventive/10 text-status-preventive border border-status-preventive/20' 
                              : 'bg-error/10 text-error border border-error/20'
                          }`}>
                            {u.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleEdit(u)} 
                              className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-colors"
                              title="Editar Usuário"
                            >
                              <Wrench size={16} />
                            </button>
                            <button 
                              onClick={() => {
                                if (confirm('Tem certeza que deseja excluir este operador?')) {
                                  deleteUser(u.id);
                                }
                              }} 
                              className="p-2 text-error hover:bg-error/10 rounded-xl transition-colors"
                              title="Excluir Usuário"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Container>
  );
}
