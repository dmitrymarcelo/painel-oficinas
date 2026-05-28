import React, { useState, useRef, useEffect } from 'react';
import { Mechanic, MechanicStatus, ServiceOrder } from '../types';
import { Filter, UserPlus, Eye, Wrench, Settings, Zap, Droplets, Clock, X, Save, Mail, Phone, Calendar, Target, DollarSign, Briefcase, MoreVertical, Edit, Trash2, MapPin, Badge, Camera, ShieldCheck, User, Users } from 'lucide-react';
import { useMechanics } from '../context/MechanicContext';
import { useMaintenance } from '../context/MaintenanceContext';
import Modal from '../components/ui/Modal';
import { motion, AnimatePresence } from 'motion/react';

export default function Mechanics() {
  const { mechanics, addMechanic, updateMechanic, deleteMechanic, loading: mechanicsLoading } = useMechanics();
  const { orders, loading: ordersLoading } = useMaintenance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMechanicId, setEditingMechanicId] = useState<string | null>(null);
  const [newMechanic, setNewMechanic] = useState<Partial<Mechanic>>({
    status: 'Disponível',
    specialties: [],
    seniority: 'Pleno',
    shift: 'Comercial',
    hourlyTarget: 8,
    productivity: 0,
    joinedAt: new Date().toISOString().split('T')[0],
    employeeId: `EMP-${Math.floor(Math.random() * 9000) + 1000}`
  });

  const toggleSpecialty = (specialty: string) => {
    const currentSpecs = newMechanic.specialties || [];
    if (currentSpecs.includes(specialty)) {
      setNewMechanic({ ...newMechanic, specialties: currentSpecs.filter(s => s !== specialty) });
    } else {
      setNewMechanic({ ...newMechanic, specialties: [...currentSpecs, specialty] });
    }
  };

  const resetForm = () => {
    setNewMechanic({
      status: 'Disponível',
      specialties: [],
      seniority: 'Pleno',
      shift: 'Comercial',
      hourlyTarget: 8,
      productivity: 0,
      joinedAt: new Date().toISOString().split('T')[0],
      employeeId: `EMP-${Math.floor(Math.random() * 9000) + 1000}`
    });
    setEditingMechanicId(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetForm();
  };

  const openAddModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleSaveMechanic = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingMechanicId) {
        await updateMechanic(editingMechanicId, newMechanic);
      } else {
        const mechanic: Mechanic = {
          id: `TEC-${Math.floor(Math.random() * 900) + 100}`,
          ...newMechanic,
          avatar: newMechanic.avatar || `https://i.pravatar.cc/150?u=${newMechanic.name}`
        } as Mechanic;
        await addMechanic(mechanic);
      }
      
      handleCloseModal();
    } catch (error) {
      console.error("Save error:", error);
      alert("Erro ao salvar técnico. Verifique os dados e tente novamente.");
    }
  };

  const openEditModal = (mechanic: Mechanic) => {
    setNewMechanic({
      ...mechanic,
      employeeId: mechanic.employeeId || `EMP-${mechanic.id.replace('TEC-', '')}`
    });
    setEditingMechanicId(mechanic.id);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este mecânico?')) {
      await deleteMechanic(id);
    }
  };

  if (mechanicsLoading || ordersLoading) {
     return (
        <div className="flex items-center justify-center p-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      );
  }

  const avgProductivity = mechanics.length ? Math.round(mechanics.reduce((acc, m) => acc + (m.productivity || 0), 0) / mechanics.length) : 0;
  
  // Calculate who is in service dynamically based on actual Service Orders
  const mechanicsInServiceCount = mechanics.filter(m => 
    orders.some(o => o.technician === m.name && (o.status === 'Em Serviço' || o.status === 'Aguardando Peças' || o.status === 'Aguardando'))
  ).length;

  const mechanicsDisponiveisCount = mechanics.filter(m => m.status !== 'Folga').length - mechanicsInServiceCount;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
            <Users size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-on-surface uppercase tracking-tight">Mecânicos e Técnicos</h1>
            <p className="text-on-surface-variant font-medium">Equipe técnica, especialidades e alocações.</p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-outline bg-surface-container-low hover:bg-surface-container hover:border-outline-variant text-on-surface rounded-xl font-bold text-sm transition-colors">
            <Filter size={18} /> Filtros
          </button>
          <button 
            onClick={openAddModal}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 bg-primary text-on-primary hover:opacity-90 rounded-xl font-bold text-sm transition-opacity shadow-sm"
          >
            <UserPlus size={18} /> Adicionar Mecânico
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Total Equipe" value={mechanics.length.toString()} icon={<Users size={20} className="text-on-surface-variant" />} />
        <KpiCard label="Em Serviço" value={mechanicsInServiceCount.toString()} icon={<Wrench size={20} className="text-blue-500" />} dotColor="bg-blue-500" />
        <KpiCard label="Disponíveis" value={Math.max(0, mechanicsDisponiveisCount).toString()} icon={<Target size={20} className="text-status-preventive" />} dotColor="bg-status-preventive" />
        <KpiCard label="Produtividade Média" value={`${avgProductivity}%`} icon={<Zap size={20} className="text-yellow-500" />} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
        <AnimatePresence>
          {mechanics.map((mechanic) => {
            const activeOrder = orders.find(o => o.technician === mechanic.name && (o.status === 'Em Serviço' || o.status === 'Aguardando Peças' || o.status === 'Aguardando'));
            return (
              <motion.div
                key={mechanic.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <MechanicCard 
                  mechanic={mechanic} 
                  activeOrder={activeOrder}
                  onEdit={() => openEditModal(mechanic)}
                  onDelete={() => handleDelete(mechanic.id)}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={handleCloseModal} 
        title={editingMechanicId ? 'Editar Técnico' : 'Cadastro de Técnico'} 
        maxWidth="max-w-4xl"
      >
        <form id="mechanic-form" onSubmit={handleSaveMechanic} className="flex flex-col gap-8">
          
          {/* SECTION 1: Personal Info */}
          <div>
            <h4 className="text-sm font-black text-on-surface uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-outline pb-2">
              <User size={18} /> Informações Pessoais
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Avatar Upload */}
              <div className="col-span-1">
                <label className="w-full aspect-square bg-surface-container-low rounded-2xl border-2 border-dashed border-outline flex flex-col items-center justify-center group cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors overflow-hidden">
                  {newMechanic.avatar ? (
                    <img src={newMechanic.avatar} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <div className="text-center p-4">
                      <Camera size={32} className="mx-auto mb-2 text-on-surface-variant group-hover:text-primary transition-colors" />
                      <span className="text-xs font-bold text-on-surface-variant uppercase">Escanear / Foto</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const imgUrl = URL.createObjectURL(file);
                        const img = new Image();
                        img.onload = () => {
                          try {
                            const canvas = document.createElement('canvas');
                            let width = img.width;
                            let height = img.height;
                            if (width > height) {
                              if (width > 800) { height *= 800 / width; width = 800; }
                            } else {
                              if (height > 800) { width *= 800 / height; height = 800; }
                            }
                            canvas.width = width; canvas.height = height;
                            const ctx = canvas.getContext('2d');
                            ctx?.drawImage(img, 0, 0, width, height);
                            const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
                            setNewMechanic(prev => ({...prev, avatar: dataUrl}));
                            URL.revokeObjectURL(imgUrl);
                          } catch (err) {
                            console.error("Error processing image:", err);
                            alert("Ocorreu um erro ao processar a imagem.");
                          }
                        };
                        img.onerror = () => { alert("Não foi possível carregar a imagem."); URL.revokeObjectURL(imgUrl); };
                        img.src = imgUrl; e.target.value = '';
                      }
                    }} 
                  />
                </label>
              </div>

              {/* Basic Info */}
              <div className="col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-on-surface-variant uppercase">Nome Completo</label>
                  <input required className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/50" placeholder="Ex: João da Silva" value={newMechanic.name || ''} onChange={e => setNewMechanic({...newMechanic, name: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase">Matrícula (ID)</label>
                  <input required className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-mono text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/50" placeholder="Ex: EMP-1050" value={newMechanic.employeeId || ''} onChange={e => setNewMechanic({...newMechanic, employeeId: e.target.value})} />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase">Data de Admissão</label>
                  <input type="date" required className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" value={newMechanic.joinedAt || ''} onChange={e => setNewMechanic({...newMechanic, joinedAt: e.target.value})} />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Professional Info */}
          <div>
            <h4 className="text-sm font-black text-on-surface uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-outline pb-2">
              <ShieldCheck size={18} /> Atuação Profissional
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Specialties */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-on-surface-variant uppercase flex items-center gap-1.5"><Briefcase size={14}/> Especialidades</label>
                <div className="flex flex-wrap gap-2 max-h-64 overflow-y-auto p-4 bg-surface-container-lowest border border-outline rounded-xl">
                  {[
                    "Mecânica Diesel", "Mecânica Motores", "Mecânica Geral", "Retífica", 
                    "Injeção Diesel", "Hidráulica", "Freio Pneumático", "Implementos", 
                    "Elétrica", "Eletrônica/Sensores", "Scanner/Diagnóstico", "Rastreadores", 
                    "Suspensão/Direção", "Alinhamento Pesado", "Câmbio/Transmissão", "Diferencial/Eixos", 
                    "Freios ABS/EBS", "Ar-Condicionado", "Soldagem", "Pintura"
                  ].map(spec => (
                    <button
                      key={spec} type="button" onClick={() => toggleSpecialty(spec)}
                      className={`text-left px-3 py-1.5 text-xs font-bold transition-all border rounded-lg ${
                        (newMechanic.specialties || []).includes(spec)
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface hover:bg-surface-container border-outline text-on-surface-variant'
                      }`}
                    >
                      {spec}
                    </button>
                  ))}
                </div>
              </div>

              {/* Operational Details */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-on-surface-variant uppercase flex items-center gap-1.5"><Badge size={14} /> Nível de Senioridade</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['Júnior', 'Pleno', 'Sênior', 'Master'].map((level) => (
                      <button
                        key={level} type="button" onClick={() => setNewMechanic({...newMechanic, seniority: level as any})}
                        className={`py-2 px-1 text-xs whitespace-nowrap font-bold border rounded-lg transition-all ${
                          newMechanic.seniority === level 
                            ? 'bg-surface-container-highest text-on-surface border-on-surface' 
                            : 'bg-surface-container-lowest hover:bg-surface-container border-outline text-on-surface-variant'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase flex items-center gap-1.5"><Clock size={14}/> Turno / Escala</label>
                    <select className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" value={newMechanic.shift} onChange={e => setNewMechanic({...newMechanic, shift: e.target.value as any})}>
                      <option value="Comercial">Comercial</option>
                      <option value="07:30 - 17:30">07:30 - 17:30</option>
                      <option value="12:00 - 22:00">12:00 - 22:00</option>
                      <option value="Matutino">Matutino</option>
                      <option value="Vespertino">Vespertino</option>
                      <option value="Noturno">Noturno</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase flex items-center gap-1.5"><Target size={14}/> Meta Diária (Horas)</label>
                    <input type="number" step="0.5" className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" value={newMechanic.hourlyTarget} onChange={e => setNewMechanic({...newMechanic, hourlyTarget: Number(e.target.value)})} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase flex items-center gap-1.5"><DollarSign size={14}/> Custo Hora (R$)</label>
                    <input type="number" step="1" className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-mono text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-on-surface-variant/50" placeholder="Ex: 45.00" value={newMechanic.baseSalary || ''} onChange={e => setNewMechanic({...newMechanic, baseSalary: Number(e.target.value)})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-on-surface-variant uppercase flex items-center gap-1.5">Status Inicial</label>
                    <select className="w-full bg-surface-container-lowest border border-outline rounded-xl px-4 py-2.5 text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" value={newMechanic.status} onChange={e => setNewMechanic({...newMechanic, status: e.target.value as MechanicStatus})}>
                      <option value="Disponível">Disponível</option>
                      <option value="Em Serviço">Em Serviço</option>
                      <option value="Folga">Folga</option>
                    </select>
                  </div>
                </div>
                
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-outline">
            <button 
              type="button"
              onClick={handleCloseModal}
              className="px-6 py-2.5 font-bold text-on-surface border border-outline rounded-xl hover:bg-surface-container transition-colors text-sm"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-6 py-2.5 bg-primary text-on-primary rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition-opacity text-sm shadow-sm"
            >
              <Save size={18} /> {editingMechanicId ? 'Salvar Alterações' : 'Cadastrar Mecânico'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function KpiCard({ label, value, icon, dotColor }: any) {
  return (
    <div className="bg-surface-container-lowest border border-outline rounded-2xl p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">{label}</span>
        {icon}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-3xl font-black text-on-surface">{value}</span>
        {dotColor && <div className={`w-3 h-3 rounded-full ${dotColor} animate-pulse`} />}
      </div>
    </div>
  );
}

function MechanicCard({ mechanic, activeOrder, onEdit, onDelete }: { mechanic: Mechanic, activeOrder?: ServiceOrder, onEdit?: () => void, onDelete?: () => void }) {
  // Determine actual availability based on whether they have an active order
  const isAvailable = mechanic.status !== 'Folga' && !activeOrder;
  const isOff = mechanic.status === 'Folga';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const SpecialtyIcon = ({ type }: { type: string }) => {
    if (type.includes('Elétrica')) return <Zap size={14} strokeWidth={2} />;
    if (type.includes('Hidráulica')) return <Droplets size={14} strokeWidth={2} />;
    return <Wrench size={14} strokeWidth={2} />;
  };

  const currentOSLabel = activeOrder?.id || mechanic.currentOS;
  const currentTaskLabel = activeOrder?.type || mechanic.currentTask;
  // If they have an active root order, consider their status dynamic
  const displayStatus = isOff ? 'Folga' : activeOrder ? 'Em Serviço' : 'Disponível';

  return (
    <div className={`bg-surface-container-lowest rounded-2xl border border-outline flex flex-col transition-all duration-200 hover:border-outline-variant hover:shadow-md ${isOff ? 'opacity-70 grayscale-[0.5]' : ''}`}>
      <div className="p-5 flex flex-col gap-4">
        
        {/* Header & Avatar */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-outline-variant bg-surface-container flex items-center justify-center shrink-0">
              {mechanic.avatar ? (
                <img src={mechanic.avatar} alt={mechanic.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-black text-on-surface-variant">
                  {mechanic.name.split(' ').map((n: string) => n[0]).join('').substring(0, 2)}
                </span>
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-on-surface leading-tight">{mechanic.name.split(' ').slice(0,2).join(' ')}</h3>
              <p className="text-xs font-medium text-on-surface-variant font-mono mt-0.5">{mechanic.employeeId || mechanic.id}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1 -mt-1 -mr-1">
             <div className="relative" ref={menuRef}>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-1.5 hover:bg-surface-container-low rounded-lg transition-colors text-on-surface-variant">
                <MoreVertical size={18} />
              </button>
              <AnimatePresence>
                {isMenuOpen && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: -5 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -5 }} transition={{ duration: 0.1 }}
                    className="absolute right-0 top-full flex flex-col w-36 bg-surface-container-lowest border border-outline rounded-xl shadow-xl z-20 py-2 overflow-hidden"
                  >
                    <button onClick={() => { setIsMenuOpen(false); onEdit?.(); }} className="w-full text-left px-4 py-2 text-sm font-medium hover:bg-surface-container transition-colors flex items-center gap-2">
                      <Edit size={16} /> Editar
                    </button>
                    <button onClick={() => { setIsMenuOpen(false); onDelete?.(); }} className="w-full text-left px-4 py-2 text-sm font-medium text-error hover:bg-error/10 transition-colors flex items-center gap-2">
                      <Trash2 size={16} /> Excluir
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Status indicator */}
        <div>
          <StatusBadge status={displayStatus} activeOS={currentOSLabel} activeTask={currentTaskLabel} />
        </div>

        {/* Specialties */}
        <div className="flex flex-wrap gap-1.5">
          {(mechanic.specialties || []).slice(0, 3).map((s, i) => (
            <div key={i} className="flex items-center gap-1.5 bg-surface-container-low px-2 py-1 rounded-lg border border-outline text-on-surface-variant">
              <SpecialtyIcon type={s} />
              <span className="text-xs font-medium">{s}</span>
            </div>
          ))}
          {mechanic.specialties && mechanic.specialties.length > 3 && (
            <div className="flex items-center justify-center bg-surface-container border border-outline text-on-surface-variant px-2 py-1 rounded-lg text-xs font-bold cursor-help" title={mechanic.specialties.join(', ')}>
              +{mechanic.specialties.length - 3}
            </div>
          )}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-3 mt-1">
          <div className="flex items-center gap-2 text-sm text-on-surface">
             <Badge size={16} className="text-on-surface-variant" />
             <span className="font-medium">{mechanic.seniority}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-on-surface">
             <Clock size={16} className="text-on-surface-variant" />
             <span className="font-medium">{mechanic.shift}</span>
          </div>
        </div>

        {/* Productivity Bar */}
        <div className="mt-2 space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-on-surface-variant uppercase tracking-wider">Produtividade</span>
            <span className="font-black text-on-surface">{mechanic.productivity}%</span>
          </div>
          <div className="h-2 bg-surface-container rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-500 ${isOff ? 'bg-outline' : 'bg-primary'}`} 
              style={{ width: `${mechanic.productivity}%` }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status, activeOS, activeTask }: { status: string, activeOS?: string, activeTask?: string }) {
  if (status === 'Em Serviço' && activeOS) {
    return (
       <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 flex flex-col gap-1 w-full">
         <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs font-bold text-primary uppercase tracking-wider">Em Serviço</span>
         </div>
         <div className="flex justify-between items-end mt-1">
            <span className="text-sm font-semibold text-on-surface truncate">{activeTask || 'Manutenção Ativa'}</span>
            <span className="text-xs font-mono font-bold text-primary px-2 py-0.5 bg-primary/10 rounded-md shrink-0">{activeOS}</span>
         </div>
       </div>
    );
  }

  const styles: Record<string, string> = {
    'Disponível': 'bg-status-preventive/10 text-status-preventive border-status-preventive/20',
    'Folga': 'bg-surface-container border-outline text-on-surface-variant',
  };

  const badgeColor = status === 'Disponível' ? 'bg-status-preventive' : 'bg-outline';

  return (
    <div className={`w-full py-2.5 px-3 rounded-xl border flex items-center justify-between ${styles[status] || styles['Disponível']}`}>
       <div className="flex items-center gap-2">
         <div className={`w-2 h-2 rounded-full ${badgeColor}`} />
         <span className="text-sm font-bold">{status}</span>
       </div>
    </div>
  );
}
