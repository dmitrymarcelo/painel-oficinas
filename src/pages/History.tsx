import React, { useState } from 'react';
import { useMaintenance } from '../context/MaintenanceContext';
import { useVehicles } from '../context/VehicleContext';
import { FileText, Search, Car, User, Calendar, CheckCircle2 } from 'lucide-react';

export default function History() {
  const { orders, loading: ordersLoading } = useMaintenance();
  const { vehicles, loading: vehiclesLoading } = useVehicles();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState('');
  
  const now = Date.now();

  const filteredOrders = orders.filter(o => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = (
      o.vehicle?.toLowerCase().includes(term) ||
      o.vehicleModel?.toLowerCase().includes(term) ||
      o.id?.toLowerCase().includes(term) ||
      o.technician?.toLowerCase().includes(term) ||
      o.type?.toLowerCase().includes(term) ||
      o.status?.toLowerCase().includes(term)
    );
    const matchesVehicle = selectedVehicle ? o.vehicle === selectedVehicle : true;
    return matchesSearch && matchesVehicle;
  }).sort((a, b) => {
    return (b.lastStatusChange || 0) - (a.lastStatusChange || 0);
  });

  if (ordersLoading || vehiclesLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-100px)]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-surface-container-lowest border border-outline/30 rounded-xl flex flex-col h-[calc(100vh-100px)] overflow-hidden shadow-sm">
      <div className="p-6 border-b border-outline/30 flex flex-col sm:flex-row items-center justify-between gap-4 bg-surface-container-low/30 shrink-0">
        <h2 className="text-xl font-bold flex items-center gap-2 text-on-surface">
          <FileText size={24} className="text-primary" /> Histórico de OS e Intervenções
        </h2>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <select
            value={selectedVehicle}
            onChange={(e) => setSelectedVehicle(e.target.value)}
            className="bg-surface-container border border-outline/50 px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-primary/50 text-on-surface font-medium cursor-pointer"
          >
            <option value="">Todos os Veículos</option>
            {vehicles.map((v, i) => (
              <option key={`${v.id}-${i}`} value={v.plate}>{v.plate} - {v.model}</option>
            ))}
          </select>
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input 
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-surface-container border border-outline/50 pl-10 pr-4 py-2.5 rounded-lg text-sm focus:outline-none focus:border-primary/50 text-on-surface font-medium placeholder:font-normal transition-colors"
            />
          </div>
        </div>
      </div>
      
      <div className="flex-1 overflow-auto bg-surface-container-lowest custom-scrollbar p-0">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead className="bg-surface-container-low/50 sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30">Ordem de Serviço</th>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30">Veículo</th>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30">Tipo / Oficina</th>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30">Status Atual</th>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30">Responsável</th>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30 text-right">Datas & Tempos</th>
              <th className="p-4 text-xs font-bold text-on-surface-variant uppercase tracking-wider border-b border-outline/30 text-right">Valor Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline/10">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-on-surface-variant text-sm py-20">
                  Nenhum registro encontrado.
                </td>
              </tr>
            ) : (
              filteredOrders.map(order => {
                const isFinalized = order.status === 'Finalizados';
                const totalPrice = (order.services || []).reduce((acc, s) => acc + (s.price || 0), 0);

                return (
                  <tr key={order.id} className="hover:bg-surface-container-highest/20 transition-colors group">
                    <td className="p-4">
                      <div className="flex flex-col gap-1.5">
                        <span className="text-sm font-bold font-mono text-on-surface">{order.id}</span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase w-max tracking-widest ${
                          order.priority === 'Urgente' ? 'bg-error/10 text-error' : 'bg-surface-container text-on-surface-variant'
                        }`}>
                          {order.priority}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-surface-container flex items-center justify-center shrink-0 border border-outline/50">
                          <Car size={18} className="text-on-surface-variant" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold uppercase tracking-widest text-on-surface">{order.vehicle}</span>
                          <span className="text-xs text-on-surface-variant line-clamp-1">{order.vehicleModel || 'N/A'}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 text-xs font-medium text-on-surface-variant">
                        <span>{order.type}</span>
                        <span className="italic">{order.workshop || 'Não atribuída'}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                         isFinalized ? 'bg-status-preventive/10 text-status-preventive' :
                         order.status === 'Ocorrências' ? 'bg-error/10 text-error' :
                         order.status === 'Aguardando Peças' ? 'bg-status-pending/10 text-status-pending' :
                         order.status === 'Em Serviço' ? 'bg-primary/10 text-primary' :
                         'bg-surface-container-highest text-on-surface-variant'
                      }`}>
                         {isFinalized && <CheckCircle2 size={12} />}
                         {order.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center border border-outline-variant">
                           <User size={14} className="text-on-surface-variant" />
                        </div>
                        <span className="text-sm font-medium">{order.technician || 'Não Definido'}</span>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="flex items-center text-xs text-on-surface-variant gap-1.5">
                           <Calendar size={12} />
                           {order.createdAt}
                           {isFinalized && order.finalizedAt && (
                             <span className="text-xs ml-1 font-mono text-on-surface">
                               ➔ {new Date(order.finalizedAt).toLocaleDateString('pt-BR')}
                             </span>
                           )}
                        </div>
                        <div className="flex items-center text-xs font-mono gap-3 mt-1">
                           <span className="text-on-surface-variant/70" title="Estimado">Est: {order.estimatedHours || '0.0h'}</span>
                           <span className={`font-bold ${isFinalized ? 'text-status-preventive' : 'text-primary'}`} title="Realizado">
                             Real: {isFinalized ? (order.realizedHours || '0.0h') : (((order.durations['Em Serviço'] || 0) + (order.status === 'Em Serviço' ? Math.floor((now - (order.lastStatusChange || now)) / 1000) : 0)) / 3600).toFixed(1) + 'h'}
                           </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <span className="text-sm font-black text-status-preventive block bg-status-preventive/10 px-2 py-1 rounded w-max ml-auto border border-status-preventive/20">
                        R$ {totalPrice.toFixed(2)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
