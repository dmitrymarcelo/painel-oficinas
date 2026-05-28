import React, { useState } from 'react';
import { Briefcase, Wrench, Trash2 } from 'lucide-react';
import { useServiceTypes } from '../context/ServiceTypeContext';
import { ServiceType } from '../types';

export default function ServiceTypes({ isEmbedded = false }: { isEmbedded?: boolean }) {
  const { serviceTypes, updateServiceType, addServiceType, deleteServiceType } = useServiceTypes();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ServiceType>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newService, setNewService] = useState<Partial<ServiceType>>({ category: 'Mecânica', estimatedHours: 1, price: 0 });

  const handleEdit = (service: ServiceType) => {
    setEditingId(service.id);
    setEditForm(service);
  };

  const handleSave = async (id: string) => {
    await updateServiceType(id, editForm);
    setEditingId(null);
  };

  const handleAdd = async () => {
    if (newService.description && newService.category) {
      await addServiceType(newService as Omit<ServiceType, 'id'>);
      setShowAddForm(false);
      setNewService({ category: 'Mecânica', estimatedHours: 1, price: 0 });
    }
  };

  const categories = Array.from(new Set(serviceTypes.map(s => s.category)));
  const Container = isEmbedded ? ({ children }: { children: React.ReactNode }) => <div className="p-6 h-full flex flex-col">{children}</div> : ({ children }: { children: React.ReactNode }) => <div className="p-8 max-w-7xl mx-auto space-y-6">{children}</div>;

  return (
    <Container>
      {!isEmbedded && (
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
            <Briefcase size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-on-surface uppercase tracking-tight">Tipos de Serviço</h1>
            <p className="text-on-surface-variant font-medium">Gerencie os tipos de serviço prestados, seus tempos e valores.</p>
          </div>
        </div>
      )}

      <div className={isEmbedded ? "flex-1 overflow-y-auto" : "bg-surface-container-lowest border border-outline rounded-2xl p-6 min-h-[500px]"}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold text-on-surface">Lista de Serviços</h2>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-primary text-on-primary px-4 py-2 rounded-sm text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            Adicionar Tipo de Serviço
          </button>
        </div>

        {showAddForm && (
          <div className="bg-surface-container-low border border-primary p-4 rounded-xl mb-6 flex flex-col gap-4">
            <h3 className="text-sm font-bold text-primary uppercase">Novo Tipo de Serviço</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex flex-col md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Descrição</label>
                <input type="text" className="bg-surface p-2 rounded border border-outline text-sm" value={newService.description || ''} onChange={e => setNewService({...newService, description: e.target.value})} placeholder="Ex: Higienização Interna" />
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Categoria</label>
                <input type="text" className="bg-surface p-2 rounded border border-outline text-sm" value={newService.category || ''} onChange={e => setNewService({...newService, category: e.target.value})} placeholder="Ex: Outros" list="cat-list" />
                <datalist id="cat-list">{categories.map(c => <option key={c} value={c} />)}</datalist>
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Tempo (Horas)</label>
                <input type="number" step="0.1" className="bg-surface p-2 rounded border border-outline text-sm" value={newService.estimatedHours} onChange={e => setNewService({...newService, estimatedHours: parseFloat(e.target.value)})} />
              </div>
              <div className="flex flex-col">
                <label className="text-[10px] uppercase font-bold text-on-surface-variant">Valor (R$)</label>
                <input type="number" step="0.01" className="bg-surface p-2 rounded border border-outline text-sm" value={newService.price} onChange={e => setNewService({...newService, price: parseFloat(e.target.value)})} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowAddForm(false)} className="px-4 py-2 text-xs font-bold hover:bg-surface-container">Cancelar</button>
              <button onClick={handleAdd} className="px-4 py-2 text-xs font-bold bg-primary text-on-primary rounded">Salvar</button>
            </div>
          </div>
        )}

        <div className="space-y-8">
          {categories.map(cat => (
            <div key={cat}>
              <h3 className="text-md font-bold text-on-surface mb-3 border-b border-outline pb-2">{cat}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {serviceTypes.filter(s => s.category === cat).map(service => (
                  <div key={service.id} className="bg-surface-container-lowest border border-outline rounded-xl p-4 flex flex-col gap-3 relative shadow-sm">
                    {editingId === service.id ? (
                      <>
                        <input 
                          type="text" 
                          value={editForm.description || ''}
                          onChange={e => setEditForm({...editForm, description: e.target.value})}
                          className="text-sm font-bold bg-surface-container p-2 rounded border border-outline" 
                        />
                        <div className="flex gap-2">
                          <div className="flex flex-col w-1/2">
                            <label className="text-[10px] uppercase font-bold text-on-surface-variant">Tempo</label>
                            <input 
                              type="number" 
                              step="0.1" 
                              value={editForm.estimatedHours || 0}
                              onChange={e => setEditForm({...editForm, estimatedHours: parseFloat(e.target.value)})}
                              className="bg-surface-container p-2 rounded border border-outline text-sm" 
                            />
                          </div>
                          <div className="flex flex-col w-1/2">
                            <label className="text-[10px] uppercase font-bold text-on-surface-variant">Valor</label>
                            <input 
                              type="number" 
                              step="0.01" 
                              value={editForm.price || 0}
                              onChange={e => setEditForm({...editForm, price: parseFloat(e.target.value)})}
                              className="bg-surface-container p-2 rounded border border-outline text-sm" 
                            />
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <button onClick={() => setEditingId(null)} className="flex-1 py-1 text-xs border border-outline rounded transition-colors hover:bg-surface-container-high">Cancelar</button>
                          <button onClick={() => { deleteServiceType(service.id); setEditingId(null); }} className="flex-1 py-1 text-xs bg-error text-white rounded transition-colors hover:bg-error/90 flex justify-center items-center gap-1"><Trash2 size={12}/> Excluir</button>
                          <button onClick={() => handleSave(service.id)} className="flex-1 py-1 text-xs bg-primary text-white rounded transition-colors hover:bg-primary/90">Salvar</button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h4 className="text-sm font-bold text-on-surface leading-tight min-h-[40px] pr-8">{service.description}</h4>
                        <button 
                          onClick={() => handleEdit(service)} 
                          className="absolute top-4 right-4 text-primary hover:bg-primary/10 p-1.5 rounded-lg transition-colors"
                        >
                          <Wrench size={14} />
                        </button>
                        <div className="flex items-center justify-between mt-auto pt-3 border-t border-outline">
                          <span className="text-xs text-on-surface-variant font-medium bg-surface-container px-2 py-1 rounded-md">{service.estimatedHours.toFixed(1)} hrs</span>
                          <span className="text-xs font-black text-status-preventive">R$ {(service.price || 0).toFixed(2)}</span>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}
