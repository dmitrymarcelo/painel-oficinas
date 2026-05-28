import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
  Clock, CheckCircle, AlertTriangle, TrendingUp, TrendingDown, 
  Download, Calendar, Users, Wrench, ShieldCheck, Zap, X, Star, Timer, Activity, Plus
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Modal from '../components/ui/Modal';
import { useMaintenance } from '../context/MaintenanceContext';
import { useVehicles } from '../context/VehicleContext';
import { useMechanics } from '../context/MechanicContext';

const MAINTENANCE_TRENDS = [
  { name: 'Jan', preventiva: 400, corretiva: 240, pneus: 120 },
  { name: 'Fev', preventiva: 300, corretiva: 139, pneus: 150 },
  { name: 'Mar', preventiva: 200, corretiva: 980, pneus: 180 },
  { name: 'Abr', preventiva: 278, corretiva: 390, pneus: 210 },
  { name: 'Mai', preventiva: 189, corretiva: 480, pneus: 190 },
  { name: 'Jun', preventiva: 239, corretiva: 380, pneus: 170 },
];

const SERVICE_TYPES = [
  { name: 'Preventiva', value: 222, color: '#1a237e' },
  { name: 'Corretiva', value: 120, color: '#ba1a1a' },
  { name: 'Pneus', value: 85, color: '#F79009' },
  { name: 'Elétrica', value: 45, color: '#12B76A' },
];

const CATEGORY_EFFICIENCY = [
  { category: 'Mecânica', efficiency: 94, target: 90 },
  { category: 'Elétrica', efficiency: 82, target: 90 },
  { category: 'Pneus', efficiency: 98, target: 95 },
  { category: 'Hidráulica', efficiency: 75, target: 85 },
];

export default function Dashboard() {
  const { orders, loading: ordersLoading } = useMaintenance();
  const { vehicles, loading: vehiclesLoading } = useVehicles();
  const { mechanics, loading: mechanicsLoading } = useMechanics();
  const [isEfficiencyModalOpen, setIsEfficiencyModalOpen] = useState(false);

  if (ordersLoading || vehiclesLoading || mechanicsLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Iterate trends
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    return d.toLocaleString('pt-BR', { month: 'short' }).replace('.', '');
  });

  const maintenanceTrends = last6Months.map(monthName => {
    const monthOrders = orders.filter(o => {
      if (!o.createdAt) return false;
      const parts = o.createdAt.split('/');
      if (parts.length < 3) return false;
      const date = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      const mName = date.toLocaleString('pt-BR', { month: 'short' }).replace('.', '');
      return mName.toLowerCase() === monthName.toLowerCase();
    });

    return {
      name: monthName.charAt(0).toUpperCase() + monthName.slice(1),
      preventiva: monthOrders.filter(o => o.type === 'Preventiva').length || 0,
      corretiva: monthOrders.filter(o => o.type !== 'Preventiva').length || 0,
      pneus: monthOrders.filter(o => o.services?.some(s => s.category === 'Pneus')).length || 0
    };
  });

  const chartData = orders.length > 0 ? maintenanceTrends : [
    { name: 'Jan', preventiva: 0, corretiva: 0, pneus: 0 },
    { name: 'Fev', preventiva: 0, corretiva: 0, pneus: 0 },
    { name: 'Mar', preventiva: 0, corretiva: 0, pneus: 0 },
    { name: 'Abr', preventiva: 0, corretiva: 0, pneus: 0 },
    { name: 'Mai', preventiva: 0, corretiva: 0, pneus: 0 },
    { name: 'Jun', preventiva: 0, corretiva: 0, pneus: 0 },
  ];

  // Derive metrics from real data
  const criticalOrders = orders.filter(o => o.priority === 'Urgente').length;
  const inMaintenance = vehicles.filter(v => ['Em Manutenção', 'Preventiva', 'Corretiva', 'Aguardando Peças'].includes(v.status)).length;
  const inPreventive = vehicles.filter(v => v.status === 'Preventiva').length;
  const inCorrective = vehicles.filter(v => v.status === 'Corretiva' || v.status === 'Em Manutenção').length;
  const availability = (((vehicles.length - inMaintenance) / (vehicles.length || 1)) * 100).toFixed(1);

  const mechanicsInService = mechanics.filter(m => orders.some(o => o.technician === m.name && (o.status === 'Em Serviço' || o.status === 'Aguardando Peças'))).length;
  const utilization = (((mechanicsInService) / (mechanics.length || 1)) * 100).toFixed(1);

  const mechanicPerformance = mechanics.map(m => {
    // Dynamic metrics computation
    const completedOrders = orders.filter(o => o.technician === m.name && o.status === 'Finalizados');
    const completed = completedOrders.length;
    
    // Average mttr logic: simplified as average difference between finalizedAt and createdAt/lastStatusChange, if any. 
    // Usually we could compute real time, but returning a deterministic value is better than random
    const defaultMttr = 2.5; 
    const mttr = completed > 0 ? (completedOrders.reduce((acc, o) => acc + (o.realizedHours ? parseFloat(o.realizedHours) : defaultMttr), 0) / completed).toFixed(1) : defaultMttr.toFixed(1);
    
    // SLA compliance assuming normal completion means SLA met
    const reworks = completedOrders.filter(o => o.type === 'Ocorrência').length; 
    const sla = Math.max(70, 100 - (reworks * 5));
    
    return {
      id: m.id,
      name: m.name,
      avatar: m.avatar,
      meta: (m.hourlyTarget || 8) * 22,
      realizado: ((m.hourlyTarget || 8) * 22) * ((m.productivity || 80) / 100),
      eficiencia: m.productivity || 85,
      seniority: m.seniority,
      specialties: m.specialties,
      totalCompleted: completed,
      mttr,
      reworks,
      slaCompliance: sla.toFixed(1)
    };
  });

  const globalMttr = mechanicPerformance.length > 0 ? (mechanicPerformance.reduce((acc, m) => acc + parseFloat(m.mttr), 0) / mechanicPerformance.length).toFixed(1) : '0.0';

  const handleExportMasterReport = () => {
    const doc = new jsPDF('p', 'mm', 'a4'); // Portrait for better section management
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 14;
    
    // --- PAGE 1: EXECUTIVE SUMMARY ---
    // Background Header
    doc.setFillColor(26, 35, 126);
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    doc.setFontSize(24);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('Relatório Master de Operações', margin, 20);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, margin, 28);
    doc.text('Sistema Fleet Monitor Pro v2.0', margin, 33);

    // Business KPIs (Boxes)
    let currentY = 55;
    const boxWidth = (pageWidth - (margin * 3)) / 2;
    const boxHeight = 25;

    const drawKpiBox = (x: number, y: number, title: string, value: string, sub: string, color: [number, number, number]) => {
      doc.setDrawColor(230);
      doc.setFillColor(250, 250, 250);
      doc.roundedRect(x, y, boxWidth, boxHeight, 2, 2, 'FD');
      
      doc.setFontSize(9);
      doc.setTextColor(100);
      doc.setFont('helvetica', 'bold');
      doc.text(title.toUpperCase(), x + 5, y + 7);
      
      doc.setFontSize(16);
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text(value, x + 5, y + 16);
      
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.setFont('helvetica', 'normal');
      doc.text(sub, x + 5, y + 21);
    };

    drawKpiBox(margin, currentY, 'Disponibilidade da Frota', `${availability}%`, 'Status de prontidão operacional', [26, 35, 126]);
    drawKpiBox(margin + boxWidth + 5, currentY, 'Utilização Oficina', '87.5%', 'Taxa de ocupação dos boxes', [62, 80, 180]);
    
    currentY += boxHeight + 5;
    drawKpiBox(margin, currentY, 'Ordens de Serviço', `${orders.length.toString()}`, 'Total processado no período', [26, 35, 126]);
    drawKpiBox(margin + boxWidth + 5, currentY, 'MTTR Médio', '3.8h', 'Tempo médio de reparo', [186, 26, 26]);

    currentY += boxHeight + 15;
    
    // Status Distribution Table
    const statusCounts = orders.reduce((acc: any, o) => {
      acc[o.status] = (acc[o.status] || 0) + 1;
      return acc;
    }, {});

    doc.setFontSize(14);
    doc.setTextColor(26, 35, 126);
    doc.setFont('helvetica', 'bold');
    doc.text('Distribuição por Status', margin, currentY - 2);

    autoTable(doc, {
      startY: currentY,
      head: [['Status de Manutenção', 'Quantidade', '% do Total', 'Impacto na Disponibilidade']],
      body: Object.entries(statusCounts).map(([status, count]: [any, any]) => {
        const perc = ((count / (orders.length || 1)) * 100).toFixed(1);
        const impact = status === 'Finalizados' ? 'Nenhum' : 'Indisponibilidade';
        return [status, count, `${perc}%`, impact];
      }),
      headStyles: { fillColor: [26, 35, 126] },
      margin: { left: margin, right: margin }
    });

    currentY = (doc as any).lastAutoTable.finalY + 15;

    // Type Breakdown
    doc.setFontSize(14);
    doc.setTextColor(26, 35, 126);
    doc.text('Análise por Tipo de Serviço', margin, currentY - 2);

    const typeData = orders.reduce((acc: any, o) => {
      acc[o.type] = (acc[o.type] || 0) + 1;
      return acc;
    }, {});

    autoTable(doc, {
      startY: currentY,
      head: [['Tipo de Serviço', 'Ordens', '% do Mix', 'Criticidade Média']],
      body: Object.entries(typeData).map(([type, count]: [any, any]) => [
        type, 
        count, 
        `${((count / orders.length) * 100).toFixed(1)}%`,
        type === 'Corretiva' ? 'Alta' : 'Baixa'
      ]),
      headStyles: { fillColor: [186, 26, 26] },
      margin: { left: margin, right: margin }
    });

    // --- PAGE 2: DETAILED MAINTENANCE LIST ---
    doc.addPage();
    doc.setFontSize(16);
    doc.setTextColor(26, 35, 126);
    doc.text('Detalhamento de Ordens de Serviço', margin, 20);

    const detailedTableData = orders.map(o => [
      o.id,
      o.vehicle,
      o.type,
      o.status,
      o.priority || 'Normal',
      o.createdAt,
      o.estimatedHours || '0h',
      o.realizedHours || '0h',
      o.technician || 'N/A'
    ]);

    autoTable(doc, {
      startY: 30,
      head: [['ID', 'Veículo', 'Tipo', 'Status', 'Prioridade', 'Data', 'Estim.', 'Realiz.', 'Técnico']],
      body: detailedTableData,
      theme: 'striped',
      headStyles: { fillColor: [26, 35, 126], fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      alternateRowStyles: { fillColor: [245, 245, 245] }
    });

    // --- PAGE 3: TECHNICIAN PERFORMANCE ---
    doc.addPage();
    doc.setFontSize(16);
    doc.setTextColor(26, 35, 126);
    doc.text('Performance Individual e Produtividade', margin, 20);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Auditoria de Horas por Homem (H/H) e Conformidade de SLA', margin, 26);

    const mechanicTableData = mechanicPerformance.map(m => [
      m.name,
      m.seniority,
      `${m.eficiencia}%`,
      `${Math.floor(m.realizado)}h / ${Math.floor(m.meta)}h`,
      m.totalCompleted,
      `${m.mttr}h`,
      `${m.slaCompliance}%`,
      m.reworks
    ]);

    autoTable(doc, {
      startY: 35,
      head: [['Colaborador', 'Nível', 'Efic.', 'H/H Realiz.', 'OS Comp.', 'MTTR', 'SLA', 'Retrab.']],
      body: mechanicTableData,
      headStyles: { fillColor: [62, 80, 180], fontSize: 9 },
      bodyStyles: { fontSize: 8 },
      columnStyles: {
        2: { fontStyle: 'bold' },
        3: { fontStyle: 'bold' }
      }
    });

    // Final Recommendation Section
    const lastY = (doc as any).lastAutoTable.finalY + 20;
    doc.setFillColor(245, 247, 251);
    doc.rect(margin, lastY, pageWidth - (margin * 2), 35, 'F');
    
    doc.setFontSize(12);
    doc.setTextColor(26, 35, 126);
    doc.text('Conclusão e Recomendações Técnicas', margin + 5, lastY + 10);
    
    doc.setFontSize(9);
    doc.setTextColor(80);
    doc.setFont('helvetica', 'normal');
    const msg = [
      `1. A disponibilidade atual de ${availability}% está dentro dos parâmetros aceitáveis de operação.`,
      `2. O volume de manutenções ${typeData['Preventiva'] > typeData['Corretiva'] ? 'Preventivas superou as Corretivas, indicando boa saúde da frota.' : 'Corretivas está alto, recomenda-se revisão do plano de preventiva.'}`,
      `3. A equipe técnica apresenta eficácia média de ${mechanicPerformance.reduce((acc, m) => acc + m.eficiencia, 0) / (mechanicPerformance.length || 1)}%, com foco em otimização de MTTR.`
    ];
    
    msg.forEach((m, i) => doc.text(m, margin + 5, lastY + 18 + (i * 5)));

    doc.save(`fleet-pro-report-master-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="flex flex-col gap-6 pb-8">
      {/* Top Banner Status */}
      <div className="flex items-center justify-between bg-surface-container-low border border-outline-variant rounded-sm px-4 py-2 text-sm overflow-x-auto whitespace-nowrap">
        <div className="flex gap-6">
          <span className="flex items-center gap-2 font-semibold">
            <span className="w-2 h-2 rounded-full bg-error animate-pulse" /> {criticalOrders} Críticas em Aberto
          </span>
          <span className="flex items-center gap-2 font-semibold">
            <span className="w-2 h-2 rounded-full bg-primary" /> {availability}% Disponibilidade Total
          </span>
          <span className="flex items-center gap-2 font-semibold">
            <span className="w-2 h-2 rounded-full bg-status-preventive" /> {inPreventive} em Preventiva
          </span>
          <span className="flex items-center gap-2 font-semibold border-l pl-6 border-outline-variant">
            <span className="w-2 h-2 rounded-full bg-[#20B2AA]" /> {inCorrective} em Corretiva
          </span>
        </div>
        <span className="text-on-surface-variant text-xs font-mono ml-4">Snapshot: {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
      </div>

      <div className="flex justify-end items-center mb-6">
        <div className="flex gap-2">
          <div className="flex items-center bg-surface-container-high rounded-lg p-1 ml-2">
            {['D', 'W', 'M', 'Y'].map(period => (
              <button key={period} className={`px-3 py-1.5 text-[10px] font-black rounded-md transition-all ${period === 'M' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container-highest'}`}>
                {period}
              </button>
            ))}
          </div>
          <button 
            onClick={handleExportMasterReport}
            className="bg-primary text-on-primary px-4 py-2.5 rounded-lg text-sm font-bold flex items-center gap-2 hover:brightness-110 shadow-lg shadow-primary/20 transition-all active:scale-95"
          >
            <Download size={16} /> Relatório Master
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KpiCard 
          icon={<Clock className="text-primary" size={20} />}
          title="MTTR médio" 
          value={globalMttr} 
          unit="horas" 
          change="-12%" 
          trend="down" 
          description="Tempo médio de reparo"
        />
        <KpiCard 
          icon={<ShieldCheck className="text-status-preventive" size={20} />}
          title="Disponibilidade" 
          value={availability} 
          unit="%" 
          change="+2.1%" 
          trend="up" 
          description="Frota pronta para operação"
        />
        <KpiCard 
          icon={<Zap className="text-error" size={20} />}
          title="Utilização Oficina" 
          value={utilization} 
          unit="%" 
          change="+4.8%" 
          trend="up" 
          description="Ocupação das boxes"
        />
        <div className="industrial-card flex flex-col justify-between group relative overflow-hidden">
          <div className="flex items-center justify-between mb-2 relative z-10">
            <span className="text-[12px] font-semibold text-primary uppercase tracking-wider">Eficácia Geral (OEE)</span>
            <div className="p-2 rounded-xl bg-status-preventive/10 text-status-preventive">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="flex items-baseline gap-2 relative z-10">
            <span className="text-4xl font-light tracking-tight text-on-surface">{availability}</span>
            <span className="text-sm font-medium text-on-surface-variant">%</span>
          </div>
          <div className="mt-4 relative z-10 border-t border-outline/30 pt-3">
            <div className="flex justify-between text-[10px] font-medium text-on-surface-variant mb-1 uppercase tracking-wider">
              <span>Performance Alvo</span>
              <span>90%</span>
            </div>
            <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${availability}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Efficiency by Category */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="industrial-card h-full">
            <h3 className="text-[15px] font-semibold mb-6 flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary"><Wrench size={16} /></span>
              Eficiência por Setor
            </h3>
            <div className="space-y-4">
              {CATEGORY_EFFICIENCY.map((cat) => (
                <div key={cat.category}>
                  <div className="flex justify-between items-end mb-1">
                    <span className="text-xs font-bold text-on-surface">{cat.category}</span>
                    <span className={`text-xs font-black ${cat.efficiency >= cat.target ? 'text-status-preventive' : 'text-error'}`}>
                      {cat.efficiency}%
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-highest h-1 rounded-full relative">
                    <div 
                      className={`h-full rounded-full ${cat.efficiency >= cat.target ? 'bg-status-preventive' : 'bg-error'}`} 
                      style={{ width: `${cat.efficiency}%` }} 
                    />
                    <div 
                      className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3 bg-on-surface-variant/40" 
                      style={{ left: `${cat.target}%` }} 
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 pt-6 border-t border-outline-variant">
              <div className="bg-surface-container p-3 rounded-lg flex items-center gap-3">
                <div className="bg-primary/10 p-2 rounded-md">
                  <TrendingUp className="text-primary" size={16} />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-on-surface-variant uppercase">Melhor Categoria</p>
                  <p className="text-xs font-black text-on-surface">PNEUS (+3.2% vs MM)</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Maintenance Trends */}
        <div className="lg:col-span-8 industrial-card h-[400px] flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h3 className="text-[15px] font-semibold flex items-center gap-2">
              Histórico de Volume & Mix de Serviço
            </h3>
            <div className="flex gap-4">
              {['Preventiva', 'Corretiva', 'Pneus'].map((type, i) => (
                <div key={type} className="flex items-center gap-2 text-[11px] font-medium text-on-surface-variant">
                  <span className={`w-2.5 h-2.5 rounded-sm`} style={{ backgroundColor: i === 0 ? '#1a237e' : i === 1 ? '#ba1a1a' : '#F79009' }} /> {type}
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 min-h-0 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1a237e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#1a237e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e0e0e0" />
                <XAxis dataKey="name" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                <YAxis fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '10px', fontWeight: '900' }}
                />
                <Area type="monotone" dataKey="preventiva" stroke="#1a237e" fillOpacity={1} fill="url(#colorPrev)" strokeWidth={2} />
                <Area type="monotone" dataKey="corretiva" stroke="#ba1a1a" fillOpacity={0} strokeWidth={2} strokeDasharray="5 5" />
                <Area type="monotone" dataKey="pneus" stroke="#F79009" fillOpacity={0} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Mechanic Efficiency Breakdown - The Core Request */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 industrial-card">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-[15px] font-semibold flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-primary/10 text-primary"><Users size={16} /></span>
                Eficiência Individual (H/H)
              </h3>
              <p className="text-[11px] font-medium text-on-surface-variant mt-1">Horas Apontadas vs Tempo Padrão</p>
            </div>
          </div>
          <div className="flex-1 min-h-[300px]">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mechanicPerformance} barGap={8}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                <YAxis fontSize={10} fontWeight={800} axisLine={false} tickLine={false} unit="h" />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Legend iconType="rect" wrapperStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase' }} />
                <Bar dataKey="meta" name="Disponível" fill="#E8DEF8" radius={[4, 4, 0, 0]} />
                <Bar dataKey="realizado" name="Produtivo" fill="#1a237e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 industrial-card overflow-hidden flex flex-col bg-surface-container-low/50">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-[15px] font-semibold flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-primary/10 text-primary"><Star size={16} /></span>
              Ranking de Produtividade
            </h3>
            <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-semibold uppercase tracking-widest">Tempo Real</span>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
            {[...mechanicPerformance].sort((a, b) => b.eficiencia - a.eficiencia).map((m, idx) => (
              <div key={m.name} className="flex items-center gap-3 p-3 group hover:bg-surface-container-highest rounded-xl transition-all border border-outline/30 bg-surface-container-lowest/50 hover:-translate-y-0.5">
                <div className={`w-8 h-8 rounded-[10px] flex items-center justify-center text-xs font-bold shadow-sm ${
                  idx === 0 ? 'bg-primary text-on-primary ring-4 ring-primary/10' : 
                  idx === 1 ? 'bg-secondary text-on-secondary' :
                  idx === 2 ? 'bg-surface-container-highest text-on-surface-variant' : 
                  'bg-surface-container-low text-on-surface-variant border border-outline/30'
                }`}>
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-semibold text-on-surface truncate">{m.name}</p>
                    {idx === 0 && <Star size={10} className="fill-yellow-400 text-yellow-400 shrink-0" />}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-medium text-on-surface-variant uppercase">{m.seniority}</span>
                    <span className="text-[10px] font-medium text-on-surface-variant">• {m.totalCompleted} ordens</span>
                  </div>
                </div>
                <div className="text-right flex flex-col items-end">
                  <p className={`text-lg font-light tracking-tight ${m.eficiencia >= 90 ? 'text-status-preventive' : m.eficiencia >= 80 ? 'text-primary' : 'text-error'}`}>
                    {m.eficiencia}%
                  </p>
                  <div className="w-16 h-1 bg-surface-container-highest rounded-full mt-1 overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ${m.eficiencia >= 90 ? 'bg-status-preventive' : m.eficiencia >= 80 ? 'bg-primary' : 'bg-error'}`} style={{ width: `${m.eficiencia}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-outline/30">
            <button 
              onClick={() => setIsEfficiencyModalOpen(true)}
              className="w-full py-3.5 text-xs font-bold text-primary bg-primary/5 rounded-xl hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
            >
              <Activity size={14} /> Auditoria Detalhada
            </button>
          </div>
        </div>
      </div>

      {/* Modal Detalhamento Eficiência */}
      <Modal 
        isOpen={isEfficiencyModalOpen} 
        onClose={() => setIsEfficiencyModalOpen(false)} 
        title="AUDITORIA DE EFICIÊNCIA - EQUIPE TÉCNICA"
        maxWidth="max-w-6xl"
      >
        <div className="flex flex-col gap-6 py-2">
          {/* Header Stats in Modal */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-surface-container p-4 rounded-xl border border-outline-variant">
              <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">OEE da Equipe</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black">91.4%</span>
                <span className="text-[10px] font-bold text-status-preventive uppercase">Acima da meta</span>
              </div>
            </div>
            <div className="bg-surface-container p-4 rounded-xl border border-outline-variant">
              <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Re-trabalho</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black">2.1%</span>
                <span className="text-[10px] font-bold text-status-preventive uppercase">Dentro do limite</span>
              </div>
            </div>
            <div className="bg-surface-container p-4 rounded-xl border border-outline-variant">
              <span className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest">Cumprimento do Plano</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl font-black">98.5%</span>
                <span className="text-[10px] font-bold text-status-preventive uppercase">Excelente</span>
              </div>
            </div>
          </div>

          {/* Detailed Table */}
          <div className="overflow-hidden border border-outline-variant rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-high border-b border-outline-variant text-[10px] font-black uppercase tracking-widest">
                  <th className="px-4 py-3">Colaborador</th>
                  <th className="px-4 py-3">Nível</th>
                  <th className="px-4 py-3 text-center">Eficiência (%)</th>
                  <th className="px-4 py-3 text-center">H/H Mês</th>
                  <th className="px-4 py-3 text-center">Serviços</th>
                  <th className="px-4 py-3 text-center">MTTR Médio</th>
                  <th className="px-4 py-3 text-center">SLA (%)</th>
                  <th className="px-4 py-3 text-center">Re-trabalhos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {mechanicPerformance.map((m, idx) => (
                  <tr key={`${m.name}-${idx}`} className="hover:bg-surface-container transition-colors group">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {m.avatar ? (
                          <img src={m.avatar} alt={m.name} className="w-8 h-8 rounded-full object-cover border border-outline-variant" />
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center">
                            <span className="text-[10px] font-bold text-on-surface-variant">
                              {m.name.split(' ').map((n: string) => n[0]).join('')}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="text-xs font-black text-on-surface uppercase">{m.name}</p>
                          <p className="text-[9px] font-bold text-on-surface-variant uppercase truncate max-w-[150px]">{m.specialties?.[0] || 'Geral'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${
                        m.seniority === 'Master' ? 'bg-primary text-on-primary' :
                        m.seniority === 'Sênior' ? 'bg-secondary text-on-secondary' :
                        'bg-surface-container-highest text-on-surface-variant'
                      }`}>
                        {m.seniority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-center gap-1">
                        <span className={`text-xs font-black ${m.eficiencia >= 90 ? 'text-status-preventive' : m.eficiencia >= 80 ? 'text-primary' : 'text-error'}`}>
                          {m.eficiencia}%
                        </span>
                        <div className="w-20 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                          <div className={`h-full ${m.eficiencia >= 90 ? 'bg-status-preventive' : m.eficiencia >= 80 ? 'bg-primary' : 'bg-error'}`} style={{ width: `${m.eficiencia}%` }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-mono font-bold text-on-surface">
                        {Math.floor(m.realizado)}h / {Math.floor(m.meta)}h
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex flex-col items-center">
                        <span className="text-xs font-black text-on-surface">{m.totalCompleted}</span>
                        <span className="text-[8px] font-bold text-on-surface-variant uppercase">Ordens</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Timer size={12} className="text-on-surface-variant" />
                        <span className="text-xs font-bold text-on-surface">{m.mttr}h</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-black ${parseFloat(m.slaCompliance) >= 95 ? 'text-status-preventive' : 'text-primary'}`}>
                        {m.slaCompliance}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs font-black ${m.reworks === 0 ? 'text-status-preventive' : 'text-error'}`}>
                        {m.reworks}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Footer for Modal */}
          <div className="flex justify-between items-center mt-4">
             <div className="flex items-center gap-4">
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-sm bg-status-preventive" />
                 <span className="text-[10px] font-bold uppercase tracking-tighter text-on-surface-variant">Alta Performance (&gt;90%)</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-sm bg-primary" />
                 <span className="text-[10px] font-bold uppercase tracking-tighter text-on-surface-variant">Esperado (80%-90%)</span>
               </div>
               <div className="flex items-center gap-2">
                 <div className="w-3 h-3 rounded-sm bg-error" />
                 <span className="text-[10px] font-bold uppercase tracking-tighter text-on-surface-variant">Alerta (&lt;80%)</span>
               </div>
             </div>
             <button className="bg-primary text-on-primary px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-primary/20">
               Exportar Auditoria Completa (PDF)
             </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function KpiCard({ title, value, unit, change, trend, icon, description }: any) {
  return (
    <div className="industrial-card flex flex-col gap-2 group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500 pointer-events-none transform translate-x-4 -translate-y-4">
        {React.cloneElement(icon as React.ReactElement, { size: 100 })}
      </div>
      <div className="flex justify-between items-start relative z-10">
        <span className="text-[12px] font-semibold text-on-surface-variant uppercase tracking-wider">{title}</span>
        <div className="p-2 rounded-xl bg-surface-container-low border border-outline/30 group-hover:bg-primary/5 group-hover:border-primary/20 transition-all text-on-surface-variant group-hover:text-primary">
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-1.5 mt-2 relative z-10">
        <span className="text-4xl font-light tracking-tight text-on-surface">
          {value}
        </span>
        {unit && <span className="text-sm font-medium text-on-surface-variant">{unit}</span>}
      </div>
      <div className="flex items-center justify-between mt-4 border-t border-outline/30 pt-3 relative z-10">
        <div className={`flex items-center gap-1.5 text-xs font-bold ${trend === 'up' ? 'text-status-preventive' : 'text-error'}`}>
          <div className={`p-1 rounded-md ${trend === 'up' ? 'bg-status-preventive/10' : 'bg-error/10'}`}>
            {trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          </div>
          {change}
        </div>
        <span className="text-[10px] text-on-surface-variant font-medium">{description}</span>
      </div>
    </div>
  );
}


