import React, { useState } from 'react';
import { useSystemUsers } from '../context/UserContext';
import { useAuth } from '../context/AuthContext';
import { LogIn, Lock, Eye, EyeOff, KeyRound, AlertCircle, User, Shield, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SystemUser } from '../types';

export default function LoginScreen() {
  const { users, loading: loadingUsers } = useSystemUsers();
  const { login: loginGoogle, loginAsUser } = useAuth();
  
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter only active users for authentication to preserve security
  const activeUsers = users.filter(u => u.status === 'Ativo');

  const handleSelectUser = (user: SystemUser) => {
    setSelectedUser(user);
    setPassword('');
    setError(null);
    setShowPassword(false);
  };

  const handleCustomLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setIsSubmitting(true);
    setError(null);

    // Artificial tiny delay for smooth retro authentic NES verification
    setTimeout(() => {
      const matchPassword = selectedUser.password || '123456';
      if (password === matchPassword) {
        loginAsUser(selectedUser);
      } else {
        setError('Senha de acesso incorreta! Verifique os dados com o administrador.');
        setIsSubmitting(false);
      }
    }, 600);
  };

  const shakeAnimation = {
    shake: {
      x: [0, -10, 10, -10, 10, 0],
      transition: { duration: 0.4 }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col items-center justify-center p-4 md:p-8 font-sans selection:bg-primary/30 relative overflow-hidden">
      {/* Background ambient decorative shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] bg-blue-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch relative z-10">
        
        {/* Left Side: Brand presentation */}
        <div className="lg:col-span-5 flex flex-col justify-between p-8 md:p-12 bg-gradient-to-br from-neutral-900 to-neutral-950 ring-1 ring-white/10 rounded-[32px] overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.03),transparent)] pointer-events-none" />
          
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Sparkles size={18} className="animate-pulse" />
              </div>
              <span className="text-sm font-black text-white uppercase tracking-widest">Fleet Monitor Pro</span>
            </div>

            <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight uppercase tracking-tighter">
              Acesso de <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Operadores</span>
            </h1>
            <p className="text-neutral-400 font-medium text-sm mt-4 leading-relaxed font-sans">
              Selecione sua conta ao lado, insira a sua credencial correspondente e acesse o painel integrado de controle de frotas e serviços em tempo real.
            </p>
          </div>

          <div className="mt-12 pt-6 border-t border-white/5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-black">
                1
              </div>
              <p className="text-xs text-neutral-400 font-semibold">Escolha o seu usuário operador na lista.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-black">
                2
              </div>
              <p className="text-xs text-neutral-400 font-semibold">Insira o código de segurança ou senha cadastrada.</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-black">
                3
              </div>
              <p className="text-xs text-neutral-400 font-semibold">Inicie a gestão de ordens de serviço e manutenção.</p>
            </div>
          </div>
        </div>

        {/* Right Side: Login box */}
        <div className="lg:col-span-7 bg-neutral-900 border border-white/10 rounded-[32px] p-6 md:p-8 flex flex-col justify-between shadow-2xl relative">
          
          <div className="flex-1 flex flex-col justify-center">
            
            <AnimatePresence mode="wait">
              {!selectedUser ? (
                // Step 1: Users Grid List
                <motion.div 
                  key="step-select-user"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col h-full"
                >
                  <div className="mb-6">
                    <h2 className="text-lg font-black text-white uppercase tracking-tight flex items-center gap-2">
                      <User size={18} className="text-primary" /> Selecione seu Usuário
                    </h2>
                    <p className="text-xs font-semibold text-neutral-400 mt-1">
                      Identifique seu perfil para prosseguir com a autenticação.
                    </p>
                  </div>

                  {loadingUsers ? (
                    <div className="flex-1 flex flex-col items-center justify-center py-12 gap-3 text-neutral-500">
                      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-bold uppercase tracking-wider">Carregando operadores...</span>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Featured Quick Access Bypass Card */}
                      <button
                        type="button"
                        onClick={() => {
                          const testUser: SystemUser = {
                            id: 'user_test_quick',
                            name: 'Operador de Teste (Acesso Rápido)',
                            email: 'teste@oficina.com',
                            role: 'Admin',
                            status: 'Ativo',
                            password: '123'
                          };
                          loginAsUser(testUser);
                        }}
                        className="w-full p-4 bg-primary/10 hover:bg-primary/20 border border-primary/30 rounded-2xl transition-all duration-200 flex items-center justify-between text-left group outline-none focus:ring-2 focus:ring-primary/40"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-on-primary font-black shrink-0 shadow-md">
                            🚀
                          </div>
                          <div>
                            <p className="text-xs font-black text-primary uppercase tracking-wider">ENTRAR DIRETO COMO TESTE</p>
                            <p className="text-xs font-bold text-white mt-0.5">Clique aqui para acesso imediato!</p>
                          </div>
                        </div>
                        <span className="text-xs font-black bg-primary/20 text-primary px-2.5 py-1 rounded-lg uppercase tracking-wider group-hover:scale-105 transition-all">
                          Acessar ⚡
                        </span>
                      </button>

                      {activeUsers.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center text-neutral-500 bg-neutral-950/40 rounded-2xl border border-white/5">
                          <AlertCircle size={28} className="text-yellow-500 mb-2" />
                          <span className="text-xs font-bold uppercase tracking-wider">Demais operadores ativos</span>
                          <p className="text-[11px] text-neutral-400 max-w-xs mt-1">Carregando coleção de usuários do banco.</p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2.5">Ou selecione um operador cadastrado:</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[240px] overflow-y-auto pr-1">
                            {activeUsers.map((u) => (
                              <button
                                key={u.id}
                                type="button"
                                onClick={() => handleSelectUser(u)}
                                className="group text-left p-4 bg-neutral-950/50 hover:bg-neutral-950 border border-white/5 hover:border-primary/40 rounded-2xl transition-all duration-200 flex items-center gap-3 outline-none focus:ring-2 focus:ring-primary/20"
                              >
                                <div className="w-10 h-10 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center shrink-0">
                                  <img 
                                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.name)}&backgroundColor=0284c7`} 
                                    alt="avatar" 
                                    className="w-full h-full object-cover rounded-xl"
                                    referrerPolicy="no-referrer"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-extrabold text-white truncate group-hover:text-primary transition-colors">
                                    {u.name}
                                  </p>
                                  <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider text-neutral-400 bg-white/5 border border-white/5">
                                    {u.role === 'Admin' ? '🛠️ Admin' : u.role === 'Manager' ? '💼 Manager' : '👁️ Viewer'}
                                  </span>
                                </div>
                                <ChevronRight size={14} className="text-neutral-600 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Backup options */}
                  <div className="mt-8 pt-6 border-t border-white/5">
                    <button
                      type="button"
                      onClick={loginGoogle}
                      className="w-full py-3.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-black uppercase tracking-wider border border-white/10 transition-all flex items-center justify-center gap-2 active:scale-95"
                    >
                      <LogIn size={15} /> Entrar com Conta Google (Admin)
                    </button>
                  </div>
                </motion.div>
              ) : (
                // Step 2: Password Challenge
                <motion.div
                  key="step-challenge"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  className="flex flex-col h-full"
                >
                  <button 
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="self-start text-[10px] font-black text-neutral-400 hover:text-white uppercase tracking-wider bg-white/5 px-2.5 py-1.5 rounded-lg mb-6 flex items-center gap-1 transition-all"
                  >
                    ← Voltar para lista
                  </button>

                  <div className="mb-6 flex items-center gap-4 bg-neutral-950/50 p-4 rounded-2xl border border-white/5">
                    <div className="w-12 h-12 rounded-xl bg-neutral-900 border border-white/10 flex items-center justify-center">
                      <img 
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedUser.name)}&backgroundColor=0284c7`} 
                        alt="avatar" 
                        className="w-full h-full object-cover rounded-xl"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-black text-white">{selectedUser.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-[10px] font-mono text-neutral-500">{selectedUser.email}</span>
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider text-primary bg-primary/10 border border-primary/20">
                          {selectedUser.role}
                        </span>
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleCustomLoginSubmit} className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Lock size={13} className="text-primary" /> Insira sua Senha de Acesso
                      </label>
                      <div className="relative">
                        <KeyRound size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                        <input 
                          type={showPassword ? "text" : "password"} 
                          required
                          autoFocus
                          disabled={isSubmitting}
                          className="bg-neutral-950 w-full pl-10 pr-12 py-3.5 text-sm font-medium text-white border border-white/10 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl outline-none transition-all placeholder:text-neutral-600" 
                          value={password} 
                          onChange={e => { setPassword(e.target.value); setError(null); }} 
                          placeholder="Digite aqui sua senha..." 
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {error && (
                        <motion.div 
                          variants={shakeAnimation}
                          animate="shake"
                          className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-xs font-bold flex items-center gap-2"
                        >
                          <AlertCircle size={15} className="shrink-0" />
                          <span>{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full py-3.5 bg-primary text-on-primary rounded-xl text-xs font-black uppercase tracking-widest hover:brightness-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Verificando Assinatura...
                        </>
                      ) : (
                        <>
                          Acessar Sistema <ChevronRight size={14} />
                        </>
                      )}
                    </button>
                    
                    {/* Inline helper for manual review of credentials */}
                    <p className="text-[10px] text-center text-neutral-600 font-medium">
                      Senha padrão para logins novos ou migrados é <strong className="text-neutral-400 font-mono">123</strong>.
                    </p>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
          
          {/* Humble clean status line in negative outer space constraint */}
          <div className="mt-8 pt-4 border-t border-white/5 text-center">
            <span className="text-[10px] text-neutral-600 font-semibold uppercase tracking-wider">
              Fleet Monitor Pro v3.1.2 • Oficina Integrada
            </span>
          </div>

        </div>

      </div>
    </div>
  );
}
