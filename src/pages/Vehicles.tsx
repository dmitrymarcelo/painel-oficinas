import React, { useState } from 'react';
import { Search, Filter, Download, Plus, ChevronLeft, ChevronRight, MoreVertical, Upload, X, Save, Truck } from 'lucide-react';
import { Vehicle } from '../types';
import { useVehicles } from '../context/VehicleContext';

export default function Vehicles() {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle, addVehicles, loading } = useVehicles();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const initialVehicleState: Partial<Vehicle> = {
    status: 'Ativo',
    km: 0,
    year: new Date().getFullYear(),
    model: '',
    plate: '',
    brand: '',
    prefix: '',
    fuelType: 'Diesel',
    category: 'Caminhão',
    costCenter: '',
  };

  const [newVehicle, setNewVehicle] = useState<Partial<Vehicle>>(initialVehicleState);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  const filteredVehicles = vehicles.filter(v => 
    v.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.prefix || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (v.costCenter || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredVehicles.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedVehicles = filteredVehicles.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const handleExportCSV = () => {
    const headers = ['Placa', 'Modelo', 'Centro de Custo', 'Frota', 'Marca', 'Ano', 'KM', 'Status', 'Combustivel', 'Categoria'];
    const csvData = vehicles.map(v => [
      v.plate, v.model, v.costCenter || '', v.prefix || '', v.brand || '', v.year, v.km, v.status, v.fuelType || '', v.category || ''
    ].join(';'));
    
    const blob = new Blob([[headers.join(';'), ...csvData].join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `frota_export_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  const downloadTemplate = () => {
    const headers = ['placa', 'modelo', 'centro de custo', 'ano', 'km'];
    const sampleData = ['AAA0003;VOLKSWAGEN SAVEIRO CS ST MB;ALMOXARIFADO;2022;125000'];
    const blob = new Blob([[headers.join(';'), ...sampleData].join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'modelo_importacao_frota.csv';
    a.click();
  };

  const handleImportCSV = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n');
      
      // Expected format: placa;modelo;centro de custo;ano;km
      const newVehiclesList: Vehicle[] = lines.slice(1).filter(line => line.trim()).map((line, index) => {
        const parts = line.split(';');
        return {
          id: `IMP-${Date.now()}-${index}`,
          plate: parts[0]?.trim() || 'S/P',
          model: parts[1]?.trim() || 'Não Informado',
          costCenter: parts[2]?.trim() || '',
          year: parseInt(parts[3]) || 2024,
          km: parseInt(parts[4]) || 0,
          status: 'Ativo',
          fuelType: 'Diesel',
          category: 'Caminhão',
          lastService: 'Importado',
          nextService: 'Agendar'
        };
      });
      await addVehicles(newVehiclesList);
      if (fileInputRef.current) fileInputRef.current.value = '';
      alert(`${newVehiclesList.length} veículos importados com sucesso.`);
    };
    reader.readAsText(file);
  };

  const handleDeleteVehicle = (id: string) => {
    if (confirm('Tem certeza que deseja remover este veículo?')) {
      deleteVehicle(id);
    }
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingId(vehicle.id);
    setIsEditing(true);
    setNewVehicle({ ...vehicle });
    setIsModalOpen(true);
  };

  const handleOpenNewModal = () => {
    setEditingId(null);
    setIsEditing(false);
    setNewVehicle(initialVehicleState);
    setIsModalOpen(true);
  };

  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isEditing && editingId) {
      await updateVehicle(editingId, newVehicle);
    } else {
      const vehicle: Vehicle = {
        id: `VEH-${Math.floor(Math.random() * 10000)}`,
        lastService: 'N/A',
        nextService: 'Agendar',
        ...newVehicle
      } as Vehicle;
      await addVehicle(vehicle);
    }

    setIsModalOpen(false);
    setIsEditing(false);
    setEditingId(null);
    setNewVehicle(initialVehicleState);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportCSV} 
        accept=".csv" 
        className="hidden" 
      />
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-on-surface">Base de Dados de Veículos</h2>
          <p className="text-sm text-on-surface-variant font-medium">Gerencie o cadastro, status e documentação de toda a frota operacional.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={downloadTemplate}
            className="industrial-card !p-2 !px-4 flex items-center gap-2 text-[10px] font-black text-primary hover:bg-primary/5 transition-colors uppercase tracking-tighter"
          >
            <Download size={14} /> Modelo CSV
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="industrial-card !p-2 !px-4 flex items-center gap-2 text-sm font-bold hover:bg-surface-container-high transition-colors"
          >
            <Upload size={16} /> Importar Planilha
          </button>
          <button 
            onClick={handleExportCSV}
            className="industrial-card !p-2 !px-4 flex items-center gap-2 text-sm font-bold hover:bg-surface-container-high transition-colors"
          >
            <Download size={16} /> Exportar CSV
          </button>
          <button 
            onClick={handleOpenNewModal}
            className="bg-primary text-on-primary px-4 py-2 rounded-sm text-sm font-bold flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <Plus size={16} /> Novo Veículo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatTile title="TOTAL DA FROTA" value={vehicles.length.toString()} sub="unidades" />
        <StatTile title="OPERACIONAIS" value={vehicles.filter(v => v.status === 'Ativo').length.toString()} trend="+2%" color="text-status-preventive" border="border-l-status-preventive" />
        <StatTile title="EM PREVENTIVA" value={vehicles.filter(v => v.status === 'Preventiva').length.toString()} sub="veículos" border="border-l-status-preventive" />
        <StatTile title="EM CORRETIVA" value={vehicles.filter(v => v.status === 'Corretiva' || v.status === 'Em Manutenção').length.toString()} sub="veículos" border="border-l-error" />
        <StatTile title="AGUARDANDO PEÇAS" value={vehicles.filter(v => v.status === 'Aguardando Peças').length.toString()} sub="veículos" border="border-l-status-pending" />
      </div>

      <div className="industrial-card !p-0 overflow-hidden shadow-sm">
        <div className="p-2 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant" size={14} />
              <input 
                type="text"
                placeholder="Buscar placa, modelo, frota..."
                className="h-8 pl-8 pr-3 bg-surface-container-lowest border border-outline rounded-sm text-xs font-bold focus:outline-none focus:border-primary w-64"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold text-on-surface-variant">
              Exibindo {filteredVehicles.length > 0 ? startIndex + 1 : 0}-{Math.min(startIndex + ITEMS_PER_PAGE, filteredVehicles.length)} de {filteredVehicles.length}
            </span>
            <div className="flex gap-1">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="p-1 hover:bg-surface-container-high transition-colors disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1 hover:bg-surface-container-high transition-colors disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="bg-surface-container-high border-b border-outline-variant">
                <th className="px-3 py-2 label-caps">Placa / Prefixo</th>
                <th className="px-3 py-2 label-caps">Marca / Modelo</th>
                <th className="px-3 py-2 label-caps">Centro de Custo</th>
                <th className="px-3 py-2 label-caps text-right">Ano</th>
                <th className="px-3 py-2 label-caps text-right">KM Atual</th>
                <th className="px-3 py-2 label-caps">Status</th>
                <th className="px-3 py-2 label-caps text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="table-data">
              {paginatedVehicles.map((v, i) => (
                <tr key={`${v.id}-${i}`} className={`border-b border-outline-variant last:border-0 hover:bg-surface-container transition-colors ${i % 2 === 0 ? 'bg-surface-container-lowest' : 'bg-surface'}`}>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-surface-container rounded flex items-center justify-center text-on-surface-variant shrink-0 border border-outline-variant/30">
                        <Truck size={12} />
                      </div>
                      <div className="flex flex-col">
                        <span className="font-mono font-bold tracking-tighter uppercase text-[11px]">{v.plate}</span>
                        <span className="text-[8px] text-on-surface-variant font-black uppercase tracking-tighter">{v.prefix || '---'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-col">
                        <span className="font-bold text-[13px]">{v.model}</span>
                        <span className="text-[9px] text-on-surface-variant font-bold">{v.brand || '---'}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-[9px] font-bold text-on-surface-variant uppercase tracking-tighter">
                    {v.costCenter || 'NÃO DEFINIDO'}
                  </td>
                  <td className="px-3 py-2 text-right text-on-surface-variant text-xs">{v.year}</td>
                  <td className="px-3 py-2 text-right font-mono text-on-surface-variant tracking-tighter text-xs">{v.km.toLocaleString()}</td>
                  <td className="px-3 py-2">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-3 py-2 text-center">
                    <div className="flex justify-center gap-1">
                      <button 
                        onClick={() => handleEditVehicle(v)}
                        className="p-1 hover:bg-primary/10 hover:text-primary transition-colors"
                        title="Editar Veículo"
                      >
                        <Save size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteVehicle(v.id)}
                        className="p-1 hover:bg-error/10 hover:text-error transition-colors"
                        title="Excluir Veículo"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Vehicle Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface w-full max-w-2xl rounded-sm border border-outline shadow-2xl flex flex-col">
            <div className="p-4 border-b border-outline-variant flex justify-between items-center bg-surface-container">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary/10 rounded-sm flex items-center justify-center text-primary">
                  <Truck size={20} />
                </div>
                <h3 className="text-lg font-black uppercase tracking-tighter">
                  {isEditing ? 'EDIÇÃO DE VEÍCULO' : 'CADASTRO DE VEÍCULO'}
                </h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-surface-container-high rounded-sm transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateVehicle} className="p-6 space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="label-caps">Prefixo / Frota</label>
                  <input 
                    className="industrial-input uppercase" 
                    placeholder="Ex: FIX-001"
                    value={newVehicle.prefix || ''}
                    onChange={e => setNewVehicle({...newVehicle, prefix: e.target.value})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="label-caps">Placa</label>
                  <input 
                    required
                    className="industrial-input uppercase font-mono" 
                    placeholder="ABC-1234"
                    value={newVehicle.plate || ''}
                    onChange={e => setNewVehicle({...newVehicle, plate: e.target.value.toUpperCase()})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="label-caps">Centro de Custo</label>
                  <input 
                    className="industrial-input uppercase" 
                    placeholder="Ex: MANUTENÇÃO"
                    value={newVehicle.costCenter || ''}
                    onChange={e => setNewVehicle({...newVehicle, costCenter: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="label-caps">Marca</label>
                  <select 
                    className="industrial-input"
                    value={newVehicle.brand}
                    onChange={e => setNewVehicle({...newVehicle, brand: e.target.value})}
                  >
                    <option value="">Selecione...</option>
                    <option>Mercedes-Benz</option>
                    <option>Scania</option>
                    <option>Volvo</option>
                    <option>Volkswagen</option>
                    <option>Ford</option>
                    <option>Toyota</option>
                    <option>Fiat</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="label-caps">Modelo</label>
                  <input 
                    required
                    className="industrial-input" 
                    placeholder="Ex: R450"
                    value={newVehicle.model || ''}
                    onChange={e => setNewVehicle({...newVehicle, model: e.target.value})}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="label-caps">Ano</label>
                  <input 
                    type="number"
                    required
                    className="industrial-input" 
                    value={newVehicle.year}
                    onChange={e => setNewVehicle({...newVehicle, year: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="label-caps">KM Inicial</label>
                  <input 
                    type="number"
                    required
                    className="industrial-input font-mono" 
                    value={newVehicle.km}
                    onChange={e => setNewVehicle({...newVehicle, km: Number(e.target.value)})}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="label-caps">Combustível</label>
                  <select 
                    className="industrial-input"
                    value={newVehicle.fuelType}
                    onChange={e => setNewVehicle({...newVehicle, fuelType: e.target.value as any})}
                  >
                    <option value="Diesel">Diesel</option>
                    <option value="Gasolina">Gasolina</option>
                    <option value="Flex">Flex</option>
                    <option value="Elétrico">Elétrico</option>
                    <option value="GNV">GNV</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <label className="label-caps">Categoria</label>
                    <select 
                        className="industrial-input"
                        value={newVehicle.category}
                        onChange={e => setNewVehicle({...newVehicle, category: e.target.value})}
                    >
                        <option value="Caminhão">Caminhão</option>
                        <option value="Van">Van</option>
                        <option value="Pickup">Pickup</option>
                        <option value="Sedan">Sedan</option>
                        <option value="Ônibus">Ônibus</option>
                        <option value="Máquina">Equipamento/Máquina</option>
                    </select>
                </div>
                <div className="space-y-1.5">
                    <label className="label-caps">Status Operacional</label>
                    <select 
                    className="industrial-input"
                    value={newVehicle.status}
                    onChange={e => setNewVehicle({...newVehicle, status: e.target.value as any})}
                    >
                        <option value="Ativo">Ativo</option>
                        <option value="Em Manutenção">Em Manutenção</option>
                        <option value="Aguardando Peças">Aguardando Peças</option>
                    </select>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 text-sm font-bold hover:bg-surface-container-high transition-colors rounded-sm"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="bg-primary text-on-primary px-8 py-2 rounded-sm text-sm font-black flex items-center gap-2 hover:opacity-90 transition-opacity shadow-lg shadow-primary/20"
                >
                  <Save size={18} /> {isEditing ? 'SALVAR ALTERAÇÕES' : 'SALVAR VEÍCULO'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ title, value, sub, trend, color, border }: any) {
  return (
    <div className={`industrial-card !p-3 flex flex-col justify-between h-20 border-l-4 ${border || 'border-l-outline-variant shadow-sm'}`}>
      <span className="label-caps !text-[9px]">{title}</span>
      <div className="flex items-baseline gap-1.5">
        <span className="text-xl font-black text-on-surface">{value}</span>
        {sub && <span className="text-[9px] font-bold text-on-surface-variant leading-none">{sub}</span>}
        {trend && <span className={`text-[9px] font-black ${color}`}>{trend}</span>}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    'Ativo': 'bg-green-50 text-status-preventive border-green-200',
    'Em Manutenção': 'bg-red-50 text-error border-red-200',
    'Corretiva': 'bg-red-50 text-error border-red-200',
    'Preventiva': 'bg-blue-50 text-primary border-blue-200',
    'Aguardando Peças': 'bg-amber-50 text-status-pending border-amber-200',
    'Indisponível': 'bg-gray-100 text-gray-500 border-gray-300',
  };
  return (
    <span className={`px-2 py-0.5 rounded-sm border text-[10px] font-black uppercase tracking-widest ${styles[status]}`}>
      {status}
    </span>
  );
}

