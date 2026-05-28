import React, { useState, useEffect } from 'react';
import { ServiceOrderStatus, MaintenanceType, ServiceOrder, TimeBlock, TimeBlockType } from '../types';
import { calculateTotalWorkedSeconds, generateTimeBlock, isBusinessHours, needsOvertimeTrigger, needsWeekendTrigger } from '../lib/timeBlockUtils';
import { Settings, Timer, AlertCircle, Package, CheckCircle2, Plus, Wrench, Truck, User, FileText, ChevronDown, Trash2, Clock, Car, Search, Calendar, Play, Pause } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import Modal from '../components/ui/Modal';
import { useVehicles } from '../context/VehicleContext';
import { useMaintenance } from '../context/MaintenanceContext';
import { useMechanics } from '../context/MechanicContext';
import { useServiceTypes } from '../context/ServiceTypeContext';

const COLUMNS: ServiceOrderStatus[] = ['Aguardando', 'Em Serviço', 'Aguardando Peças', 'Finalizados', 'Ocorrências'];

// Helper to format seconds to HH:mm:ss
const formatDuration = (totalSeconds: number) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

// Helper for shorter format (m)
const formatShortDuration = (totalSeconds: number) => {
  const m = Math.floor(totalSeconds / 60);
  return `${m}m`;
};

// Play a synthesized retro 8-bit Super Mario-inspired Course Clear Fanfare
const playMarioTheme = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    
    // Note frequencies for course clear fanfare
    const Ab4 = 415.30;
    const Bb4 = 466.16;
    const C5 = 523.25;
    const D5 = 587.33;
    const Eb5 = 622.25;
    const E5 = 659.25;
    const F5 = 698.46;
    const G5 = 783.99;
    const Ab5 = 830.61;
    const Bb_5 = 932.33;
    const C6 = 1046.50;
    const D6 = 1174.66;
    const Eb6 = 1244.51;
    const E6 = 1318.51;
    const F6 = 1396.91;
    const G6 = 1567.98;
    const C7 = 2093.00;

    const melody = [
      // 1. C Major Arpeggio (rising)
      { freq: C5, dur: 0.08, pause: 0.0 },
      { freq: E5, dur: 0.08, pause: 0.08 },
      { freq: G5, dur: 0.08, pause: 0.16 },
      { freq: C6, dur: 0.08, pause: 0.24 },
      { freq: E6, dur: 0.08, pause: 0.32 },
      { freq: G6, dur: 0.15, pause: 0.40 },
      { freq: E6, dur: 0.10, pause: 0.55 },
      { freq: C6, dur: 0.15, pause: 0.65 },

      // 2. Ab Major Arpeggio (rising)
      { freq: Ab4, dur: 0.08, pause: 0.85 },
      { freq: C5, dur: 0.08, pause: 0.93 },
      { freq: Eb5, dur: 0.08, pause: 1.01 },
      { freq: Ab5, dur: 0.08, pause: 1.09 },
      { freq: C6, dur: 0.08, pause: 1.17 },
      { freq: Eb6, dur: 0.15, pause: 1.25 },
      { freq: C6, dur: 0.10, pause: 1.40 },
      { freq: Ab5, dur: 0.15, pause: 1.50 },

      // 3. Bb Major Arpeggio (rising)
      { freq: Bb4, dur: 0.08, pause: 1.70 },
      { freq: D5, dur: 0.08, pause: 1.78 },
      { freq: F5, dur: 0.08, pause: 1.86 },
      { freq: Bb_5, dur: 0.08, pause: 1.94 },
      { freq: D6, dur: 0.08, pause: 2.02 },
      { freq: F6, dur: 0.15, pause: 2.10 },
      { freq: D6, dur: 0.10, pause: 2.25 },
      { freq: Bb_5, dur: 0.15, pause: 2.35 },

      // 4. Grand Finale (G6 triplets and high C7!)
      { freq: G6, dur: 0.08, pause: 2.55 },
      { freq: G6, dur: 0.08, pause: 2.65 },
      { freq: G6, dur: 0.08, pause: 2.75 },
      { freq: G6, dur: 0.12, pause: 2.85 },
      { freq: C7, dur: 0.60, pause: 3.02 }
    ];

    const startTime = ctx.currentTime + 0.05;

    melody.forEach((note) => {
      const noteStart = startTime + note.pause;
      const noteEnd = noteStart + note.dur;

      // Retro lead with a square wave for that authentic NES/SNES feel
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(note.freq, noteStart);

      const maxVol = 0.06;
      gainNode.gain.setValueAtTime(0, noteStart);
      gainNode.gain.linearRampToValueAtTime(maxVol, noteStart + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(maxVol * 0.4, noteStart + 0.04);
      gainNode.gain.setValueAtTime(maxVol * 0.4, noteEnd - 0.02);
      gainNode.gain.linearRampToValueAtTime(0.0001, noteEnd);

      osc.connect(gainNode);

      // Low warm underlay with a triangle wave (analogous to the classic triangle bass channel)
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(note.freq / 2, noteStart);
      
      subGain.gain.setValueAtTime(0, noteStart);
      subGain.gain.linearRampToValueAtTime(0.04, noteStart + 0.01);
      subGain.gain.linearRampToValueAtTime(0.0001, noteEnd);
      subOsc.connect(subGain);

      // Dynamic compressor to prevent any clipping distortion
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-20, ctx.currentTime);
      comp.knee.setValueAtTime(10, ctx.currentTime);
      comp.ratio.setValueAtTime(8, ctx.currentTime);
      comp.attack.setValueAtTime(0.001, ctx.currentTime);
      comp.release.setValueAtTime(0.1, ctx.currentTime);

      gainNode.connect(comp);
      subGain.connect(comp);
      comp.connect(ctx.destination);

      osc.start(noteStart);
      subOsc.start(noteStart);
      
      osc.stop(noteEnd);
      subOsc.stop(noteEnd);
    });
  } catch (err) {
    console.error("Failed to play Mario melody:", err);
  }
};

export default function MaintenancePanel() {
  const { orders, addOrder, updateOrder, deleteOrder, loading: ordersLoading } = useMaintenance();
  const { vehicles, updateVehicle, loading: vehiclesLoading } = useVehicles();
  const { mechanics, loading: mechanicsLoading } = useMechanics();
  const { serviceTypes } = useServiceTypes();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [isServiceSelectionOpen, setIsServiceSelectionOpen] = useState(false);
  const [pendingSelectionOrder, setPendingSelectionOrder] = useState<ServiceOrder | null>(null);

  // Real-time ticking for UI timers
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);

      const d = new Date(currentTime);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const mins = d.getHours() * 60 + d.getMinutes();

      if (!isWeekend && mins >= 1065) { // 17:45
        orders.forEach((order) => {
          if (order.status === 'Em Serviço') {
            const activeBlock = order.timeBlocks?.find((tb: any) => !tb.endTime);
            if (activeBlock && activeBlock.timeType === 'Tempo Normal') {
              activeBlock.endTime = new Date(d.setHours(17, 30, 0, 0)).getTime();
              updateOrder(order.id, {
                status: 'Aguardando',
                lastStatusChange: currentTime,
                timeBlocks: [...(order.timeBlocks || [])]
              });
            }
          }
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [orders, updateOrder]);

  // Listener for global "Nova OS" button
  useEffect(() => {
    const handleOpen = () => {
      setEditingOrderId(null);
      resetForm();
      setIsModalOpen(true);
    };
    window.addEventListener('open-new-os-modal', handleOpen);
    return () => window.removeEventListener('open-new-os-modal', handleOpen);
  }, []);

  // Listener for "create-timeblock"
  useEffect(() => {
    const handleCreateTimeBlock = async (e: Event) => {
      const customEvent = e as CustomEvent;
      const { orderId, tb } = customEvent.detail;
      const order = orders.find(o => o.id === orderId);
      if (order) {
        await updateOrder(orderId, { timeBlocks: [...(order.timeBlocks || []), tb] });
      }
    };
    window.addEventListener('create-timeblock', handleCreateTimeBlock);
    return () => window.removeEventListener('create-timeblock', handleCreateTimeBlock);
  }, [orders, updateOrder]);

  // Form State
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [newOrder, setNewOrder] = useState({
    type: 'Preventiva' as MaintenanceType,
    priority: 'Normal',
    workshop: '',
    description: ''
  });

  // Services List State
  const [services, setServices] = useState<any[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [currentService, setCurrentService] = useState({
    description: '',
    category: 'Mecânica',
    hours: '1',
    mechanicId: '',
    price: 0,
    serviceTypeId: ''
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newAttachments = [...attachments];
    let loadedCount = 0;

    Array.from(files).forEach((file: File) => {
      if (file.size > 500 * 1024) { // limiting to 500KB since it uses DataURL in firestore (1MB document limit)
         alert(`O arquivo ${file.name} excede o limite de 500KB e não pode ser carregado.`);
         loadedCount++;
         if (loadedCount === files.length) {
            setAttachments(newAttachments);
         }
         return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        newAttachments.push({
          id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl: event.target?.result as string,
          createdAt: Date.now()
        });
        loadedCount++;
        if (loadedCount === files.length) {
          setAttachments(newAttachments);
        }
      };
      reader.readAsDataURL(file);
    });
    
    if (e.target) {
       e.target.value = ''; // Reset input
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments(attachments.filter(a => a.id !== id));
  };


  const handleServiceDescriptionChange = (desc: string) => {
    const standard = serviceTypes.find(s => s.description === desc);
    if (standard) {
      setCurrentService({
        ...currentService,
        description: desc,
        category: standard.category,
        hours: standard.estimatedHours.toString(),
        price: standard.price,
        serviceTypeId: standard.id
      });
    } else {
      setCurrentService({
        ...currentService,
        description: desc,
        price: 0,
        serviceTypeId: ''
      });
    }
  };

  const selectedVehicle = vehicles.find(v => v.id === selectedVehicleId);

  const onDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const order = orders.find((o: ServiceOrder) => o.id === draggableId);
    if (!order) return;

    // Create a copy of the object to avoid mutation
    const updatedOrder = { ...order };
    const currentTime = Date.now();
    
    // Calculate elapsed time in previous status
    const elapsedSeconds = Math.floor((currentTime - (updatedOrder.lastStatusChange || currentTime)) / 1000);
    const previousStatus = updatedOrder.status;

    // Regra específica para Ocorrências: Só podem ir para Finalizados
    if (updatedOrder.type === 'Ocorrência' && destination.droppableId !== 'Finalizados' && destination.droppableId !== 'Ocorrências') {
      return;
    }

    updatedOrder.timeBlocks = [...(updatedOrder.timeBlocks || [])];

    // Se saiu de "Em Serviço" (pausa manual/finalização)
    if (previousStatus === 'Em Serviço' && destination.droppableId !== 'Em Serviço') {
      const activeBlock = updatedOrder.timeBlocks.find(tb => !tb.endTime);
      if (activeBlock) {
        activeBlock.endTime = currentTime;
      }
    }

    // Accumulate time in previous status (fallback / for other statuses)
    updatedOrder.durations = {
      ...updatedOrder.durations,
      [previousStatus]: (updatedOrder.durations[previousStatus as keyof typeof updatedOrder.durations] || 0) + elapsedSeconds
    };

    // Update status and timestamp
    updatedOrder.status = destination.droppableId as ServiceOrderStatus;
    updatedOrder.lastStatusChange = currentTime;

    // If moving to "Finalizados", automatically finalize all services
    if (updatedOrder.status === 'Finalizados') {
      updatedOrder.activeServiceId = null;
      updatedOrder.finalizedAt = Date.now();
      updatedOrder.services = (updatedOrder.services || []).map(s => {
        if (s.status !== 'Finalizado') {
          const finishedAt = Date.now();
          const start = s.startedAt || order.lastStatusChange || currentTime;
          const diffMinutes = Math.floor((finishedAt - start) / 60000);
          return {
            ...s,
            status: 'Finalizado' as const,
            finishedAt,
            realizedMinutes: (s.realizedMinutes || 0) + Math.max(0, diffMinutes)
          };
        }
        return s;
      });
      
      // Calculate total realized hours correctly
      const totalMinutes = updatedOrder.services.reduce((acc, s) => acc + (s.realizedMinutes || 0), 0);
      updatedOrder.realizedHours = `${(totalMinutes / 60).toFixed(1)}h`;
    }

    // If moving to "Em Serviço", prepare for service selection
    if (updatedOrder.status === 'Em Serviço') {
      setPendingSelectionOrder(updatedOrder);
      setIsServiceSelectionOpen(true);
    }

    // Update Vehicle Status based on OS status
    const v = vehicles.find(veh => veh.plate === order.vehicle);
    if (v) {
      const newVehicleStatus = updatedOrder.status === 'Finalizados' ? 'Ativo' : (updatedOrder.type === 'Preventiva' ? 'Preventiva' : 'Corretiva');
      if (v.status !== newVehicleStatus) {
        await updateVehicle(v.id, { status: newVehicleStatus });
      }
    }

    updatedOrder.realizedHours = (calculateTotalWorkedSeconds(updatedOrder.timeBlocks, currentTime) / 3600).toFixed(1) + 'h';
    
    await updateOrder(order.id, updatedOrder);
  };

  const handleStartService = async (serviceId: string) => {
    if (!pendingSelectionOrder) return;
    
    const currentTime = Date.now();
    const updatedServices = (pendingSelectionOrder.services || []).map(s => {
      if (s.id === serviceId) {
        return { ...s, status: 'Em Execução' as const, startedAt: currentTime };
      }
      return s;
    });

    const isWknd = needsWeekendTrigger(new Date(currentTime));
    const isOt = needsOvertimeTrigger(new Date(currentTime));
    const timeType: TimeBlockType = isWknd ? 'Hora Extra 100%' : (isOt ? 'Hora Extra' : 'Tempo Normal');
    const action = isWknd ? 'Gatilho Fim de Semana' : (isOt ? 'Gatilho Extensão' : 'Iniciou Expediente');

    const newTimeBlock = generateTimeBlock(action, currentTime, timeType, pendingSelectionOrder.technician);
    const updatedTimeBlocks = [...(pendingSelectionOrder.timeBlocks || []), newTimeBlock];

    const updatedOrder = {
      ...pendingSelectionOrder,
      services: updatedServices,
      activeServiceId: serviceId,
      timeBlocks: updatedTimeBlocks
    };

    // Update local state if editing the same order in the modal
    if (editingOrderId === pendingSelectionOrder.id) {
      setServices(updatedServices);
    }

    await updateOrder(pendingSelectionOrder.id, updatedOrder);

    setIsServiceSelectionOpen(false);
    setPendingSelectionOrder(null);
  };

  const [isFinishing, setIsFinishing] = useState<string | null>(null);
  const [motivationMessage, setMotivationMessage] = useState<string | null>(null);

  const MOTIVATIONAL_MESSAGES = [
    "Excelente trabalho! Você superou as expectativas e entregou antes do prazo! 🚀",
    "Parabéns pela eficiência! Mais um serviço finalizado com maestria! 🛠️✨",
    "Incrível! Sua agilidade e foco são inspiradores para toda a equipe! 💪",
    "Serviço de elite! Finalizado antes do tempo com qualidade impecável! 🏆",
    "Você é uma máquina! Eficiência máxima na execução! Valeu pelo empenho! 🔥"
  ];

  const handleFinishService = async (orderId: string, serviceId: string) => {
    if (isFinishing) return;
    setIsFinishing(serviceId);

    const order = orders.find(o => o.id === orderId);
    if (!order) {
      setIsFinishing(null);
      return;
    }

    let isAheadOfSchedule = false;

    const updatedServices = (order.services || []).map(s => {
      if (s.id === serviceId) {
        const finishedAt = Date.now();
        const start = s.startedAt || order.lastStatusChange;
        const diffMinutes = Math.floor((finishedAt - start) / 60000);
        
        // Verifica se terminou antes do estimado (convertendo horas estimadas para minutos)
        if (diffMinutes < (s.hours * 60)) {
          isAheadOfSchedule = true;
        }

        return { 
          ...s, 
          status: 'Finalizado' as const, 
          finishedAt,
          realizedMinutes: (s.realizedMinutes || 0) + diffMinutes
        };
      }
      return s;
    });

    // Update local state immediately for responsiveness
    if (editingOrderId === orderId) {
      setServices(updatedServices);
    }

    try {
      await updateOrder(orderId, {
        ...order,
        services: updatedServices,
        activeServiceId: null
      });

      // Trigger celebration on completing a service
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#3b82f6', '#fbbf24']
      });

      const basePhrase = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
      setMotivationMessage(
        isAheadOfSchedule 
          ? `🏆 [EFICIÊNCIA MÁXIMA] ${basePhrase}`
          : `🛠️ [SERVIÇO CONCLUÍDO] ${basePhrase}`
      );
      playMarioTheme();
      
      // Keep message visible for 8 seconds to match the energetic retro finish
      setTimeout(() => setMotivationMessage(null), 8000);
    } finally {
      setIsFinishing(null);
    }
  };

  const addService = () => {
    if (!currentService.description) return;
    setServices([...services, { ...currentService, id: Date.now().toString() }]);
    setCurrentService({ description: '', category: 'Mecânica', hours: '1', mechanicId: '', price: 0, serviceTypeId: '' });
  };

  const removeService = (id: string) => {
    setServices(services.filter(s => s.id !== id));
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!editingOrderId) {
      const activeOrder = orders.find(o => o.vehicle === selectedVehicle?.plate && o.status !== 'Finalizados');
      if (activeOrder) {
        setFormError(`O veículo ${selectedVehicle?.plate} já possui uma Ordem de Serviço ativa (${activeOrder.id}). Finalize-a antes de abrir uma nova.`);
        return;
      }
    }
    
    const initialStatus: ServiceOrderStatus = newOrder.type === 'Ocorrência' ? 'Ocorrências' : 'Aguardando';
    const totalEstHours = services.reduce((sum, s) => sum + parseFloat(s.hours || '0'), 0);

    if (editingOrderId) {
      await updateOrder(editingOrderId, {
        vehicle: selectedVehicle?.plate || 'Veículo não informado',
        vehicleModel: selectedVehicle?.model || 'Desconhecido',
        vehicleCategory: selectedVehicle?.category || 'Caminhão',
        costCenter: selectedVehicle?.costCenter || 'Sem Centro',
        technician: services[0]?.mechanicId ? (mechanics.find(m => m.id === services[0].mechanicId)?.name || 'Não atribuído') : 'Não atribuído',
        estimatedHours: `${totalEstHours < 0.1 ? totalEstHours.toFixed(3) : totalEstHours.toFixed(1)}h`,
        services: [...services],
        attachments: [...attachments],
        ...newOrder
      });

      // Update vehicle status in case it was changed
      const v = vehicles.find(veh => veh.id === selectedVehicleId);
      if (v) {
        const targetStatus = newOrder.type === 'Preventiva' ? 'Preventiva' : 'Corretiva';
        if (v.status !== targetStatus) await updateVehicle(v.id, { status: targetStatus });
      }
    } else {
      const order: ServiceOrder = {
        id: `OS-2023-${Math.floor(Math.random() * 10000)}`,
        status: initialStatus,
        lastStatusChange: Date.now(),
        vehicle: selectedVehicle?.plate || 'Veículo não informado',
        vehicleModel: selectedVehicle?.model || 'Desconhecido',
        vehicleCategory: selectedVehicle?.category || 'Caminhão',
        costCenter: selectedVehicle?.costCenter || 'Sem Centro',
        technician: services[0]?.mechanicId ? (mechanics.find(m => m.id === services[0].mechanicId)?.name || 'Não atribuído') : 'Não atribuído',
        createdAt: new Date().toLocaleDateString('pt-BR'),
        estimatedHours: `${totalEstHours < 0.1 ? totalEstHours.toFixed(3) : totalEstHours.toFixed(1)}h`,
        realizedHours: '0.0h',
        durations: {
          'Aguardando': 0,
          'Em Serviço': 0,
          'Aguardando Peças': 0,
          'Finalizados': 0,
          'Ocorrências': 0
        },
        services: [...services],
        attachments: [...attachments],
        ...newOrder
      } as any;
      await addOrder(order);

      // Update vehicle status
      if (selectedVehicle) {
        const targetStatus = newOrder.type === 'Preventiva' ? 'Preventiva' : 'Corretiva';
        if (selectedVehicle.status !== targetStatus) {
          await updateVehicle(selectedVehicle.id, { status: targetStatus });
        }
      }
    }

    setIsModalOpen(false);
    setEditingOrderId(null);
    resetForm();
  };

  const handleEditOrder = (order: ServiceOrder) => {
    const v = vehicles.find(v => v.plate === order.vehicle);
    setSelectedVehicleId(v?.id || '');
    setNewOrder({
      type: order.type,
      priority: order.priority || 'Normal',
      workshop: order.workshop || '',
      description: order.description
    });
    setServices(order.services || []);
    setAttachments(order.attachments || []);
    setEditingOrderId(order.id);
    setIsModalOpen(true);
  };

  const resetForm = () => {
    setSelectedVehicleId('');
    setFormError(null);
    setNewOrder({ type: 'Preventiva', priority: 'Normal', workshop: '', description: '' });
    setServices([]);
    setAttachments([]);
  };

  const handleDeleteOrder = async (id: string) => {
    if (confirm('Deseja excluir esta Ordem de Serviço?')) {
      await deleteOrder(id);
    }
  };

  const today = new Date().toLocaleDateString('pt-BR');
  
  // Apenas as OS ativas e as finalizadas no dia atual (zeram 00h)
  const activeOrders = orders.filter(o => 
    o.status !== 'Finalizados' || 
    (o.status === 'Finalizados' && o.finalizedAt && new Date(o.finalizedAt).toLocaleDateString('pt-BR') === today)
  );

  const occurrencesToday = orders.filter(o => 
    o.type === 'Ocorrência' && 
    o.status === 'Finalizados' && 
    o.finalizedAt && 
    new Date(o.finalizedAt).toLocaleDateString('pt-BR') === today
  ).length;

  if (ordersLoading || vehiclesLoading || mechanicsLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] gap-4 px-2">

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 shrink-0">
        <KpiSmall title="TOTAL ATIVAS" value={activeOrders.length} icon={Settings} color="bg-primary text-on-primary" />
        <KpiSmall title="CRÍTICAS" value={activeOrders.filter(o => o.type === 'Corretiva').length} icon={AlertCircle} color="bg-error text-on-error" />
        <KpiSmall title="AGUARDANDO PEÇAS" value={activeOrders.filter(o => o.status === 'Aguardando Peças').length} icon={Package} color="bg-status-pending text-on-primary" />
        <KpiSmall title="OCORRÊNCIAS HOJE" value={occurrencesToday} icon={FileText} color="bg-status-pending text-on-primary" />
        <KpiSmall title="FINALIZADAS HOJE" value={activeOrders.filter(o => o.status === 'Finalizados').length} icon={CheckCircle2} color="bg-status-preventive text-on-primary" />
      </div>

      <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto min-h-0 pb-4 scrollbar-thin scrollbar-thumb-outline-variant">
          <div className="flex gap-4 h-full">
            {COLUMNS.map((status) => (
              <KanbanColumn 
                key={status} 
                status={status} 
                orders={activeOrders.filter(o => o.status === status)} 
                onEditOrder={handleEditOrder}
                now={now}
              />
            ))}
          </div>
        </div>
      </DragDropContext>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => {
          setIsModalOpen(false);
          setEditingOrderId(null);
          resetForm();
        }} 
        title={editingOrderId ? "Editar Ordem de Serviço" : "Nova Ordem de Serviço"} 
        maxWidth="max-w-7xl"
      >
        <form onSubmit={handleCreateOrder} className="flex flex-col gap-6">
          {formError && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-error/10 border border-error/20 p-4 rounded-xl flex items-center gap-3 text-error"
            >
              <AlertCircle size={20} className="shrink-0" />
              <div className="flex flex-col">
                <span className="text-sm font-black uppercase tracking-tight">Atenção: OS em Aberto</span>
                <span className="text-xs font-bold opacity-90">{formError}</span>
              </div>
            </motion.div>
          )}
          
          <div className="flex flex-col gap-6">
            {/* Informações Gerais */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline flex flex-col gap-5 shadow-sm">
              <h3 className="text-sm font-black uppercase tracking-tight text-on-surface border-b border-outline pb-2">Informações Gerais</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                <div className="flex flex-col gap-1.5">
                  <label className="label-caps !text-[10px] ml-1">Placa do Veículo *</label>
                  <div className="relative">
                    <select 
                      required
                      className="w-full h-11 px-4 bg-surface-container border border-outline rounded-lg text-sm appearance-none focus:outline-none focus:border-primary/50"
                      value={selectedVehicleId}
                      onChange={e => {
                        setSelectedVehicleId(e.target.value);
                        setFormError(null);
                      }}
                    >
                      <option value="">Selecione um veículo...</option>
                      {vehicles.map((v, i) => <option key={`${v.id}-${i}`} value={v.id}>{v.plate} ({v.model}) - {v.status}</option>)}
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="label-caps !text-[10px] ml-1">Modelo</label>
                  <input 
                    disabled
                    className="w-full h-11 px-4 bg-surface-container/50 border border-outline rounded-lg text-sm text-on-surface-variant italic"
                    value={selectedVehicle?.model || 'Selecionado automaticamente'}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="label-caps !text-[10px] ml-1">Centro de Custo</label>
                  <input 
                    disabled
                    className="w-full h-11 px-4 bg-surface-container/50 border border-outline rounded-lg text-sm text-on-surface-variant italic"
                    value={selectedVehicle?.costCenter || (selectedVehicleId ? 'Sem Centro' : 'Selecionado automaticamente')}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="label-caps !text-[10px] ml-1">Tipo de Serviço *</label>
                  <div className="relative">
                    <select 
                      required
                      className="w-full h-11 px-4 bg-surface-container border border-outline rounded-lg text-sm appearance-none focus:outline-none focus:border-primary/50"
                      value={newOrder.type}
                      onChange={e => setNewOrder({...newOrder, type: e.target.value as MaintenanceType})}
                    >
                      <option value="Preventiva">Preventiva</option>
                      <option value="Corretiva">Corretiva</option>
                      <option value="Tav">Tav</option>
                      <option value="Terceiro">Terceiro</option>
                      <option value="Ocorrência">Ocorrência</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="label-caps !text-[10px] ml-1">Prioridade *</label>
                  <div className="relative">
                    <select 
                      required
                      className="w-full h-11 px-4 bg-surface-container border border-outline rounded-lg text-sm appearance-none focus:outline-none focus:border-primary/50"
                      value={newOrder.priority}
                      onChange={e => setNewOrder({...newOrder, priority: e.target.value})}
                    >
                      <option value="Normal">Normal</option>
                      <option value="Urgente">Urgente</option>
                      <option value="Baixa">Baixa</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="label-caps !text-[10px] ml-1">Oficina *</label>
                  <div className="relative">
                    <select 
                      required
                      className="w-full h-11 px-4 bg-surface-container border border-outline rounded-lg text-sm appearance-none focus:outline-none focus:border-primary/50"
                      value={newOrder.workshop}
                      onChange={e => setNewOrder({...newOrder, workshop: e.target.value})}
                    >
                      <option value="">Selecione a oficina...</option>
                      <option value="Oficina Leve">Oficina Leve</option>
                      <option value="Oficina Pesada">Oficina Pesada</option>
                      <option value="Oficina de Lanchas">Oficina de Lanchas</option>
                      <option value="Oficina de Motos">Oficina de Motos</option>
                      <option value="Funilaria e Pintura">Funilaria e Pintura</option>
                    </select>
                    <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <label className="label-caps !text-[10px] ml-1">Descrição do Problema *</label>
                <textarea 
                  required
                  rows={3}
                  className="w-full px-4 py-3 bg-surface-container border border-outline rounded-lg text-sm focus:outline-none focus:border-primary/50 resize-none"
                  placeholder="Descreva detalhadamente o problema relatado..."
                  value={newOrder.description}
                  onChange={e => setNewOrder({...newOrder, description: e.target.value})}
                />
              </div>
            </div>

            {/* Serviços */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline flex flex-col gap-5 shadow-sm">
              <h3 className="text-sm font-black uppercase tracking-tight text-on-surface border-b border-outline pb-2">Serviços e Valores</h3>
              
              <div className="p-4 bg-surface-container/30 border border-outline rounded-xl flex flex-col gap-4">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-4 flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase ml-0.5">Descrição do Serviço</label>
                    <input 
                      list="standard-services"
                      className="h-10 px-3 bg-surface-container-lowest border border-outline rounded-lg text-xs"
                      placeholder="Ex: Troca de Óleo"
                      value={currentService.description}
                      onChange={e => handleServiceDescriptionChange(e.target.value)}
                    />
                    <datalist id="standard-services">
                      {serviceTypes.map((s, idx) => (
                        <option key={idx} value={s.description} />
                      ))}
                    </datalist>
                  </div>
                  <div className="md:col-span-3 flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase ml-0.5">Categoria</label>
                    <select 
                      className="h-10 px-2 bg-surface-container-lowest border border-outline rounded-lg text-xs"
                      value={currentService.category}
                      onChange={e => setCurrentService({...currentService, category: e.target.value})}
                    >
                      <option>Mecânica</option>
                      <option>Elétrica</option>
                      <option>Pneus</option>
                      <option>Hidráulica</option>
                      <option>Outros</option>
                    </select>
                  </div>
                  <div className="md:col-span-3 flex flex-col gap-1 relative">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase ml-0.5">Mecânico</label>
                    <select 
                      className="h-10 px-2 bg-surface-container-lowest border border-outline rounded-lg text-xs"
                      value={currentService.mechanicId}
                      onChange={e => setCurrentService({...currentService, mechanicId: e.target.value})}
                    >
                      <option value="">Selecione...</option>
                      {mechanics.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-1 flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase ml-0.5">Hrs</label>
                    <input 
                      type="number"
                      className="h-10 px-2 bg-surface-container-lowest border border-outline rounded-lg text-xs"
                      value={currentService.hours}
                      onChange={e => setCurrentService({...currentService, hours: e.target.value})}
                    />
                  </div>
                  <div className="md:col-span-1 flex flex-col gap-1">
                    <label className="text-[10px] font-bold text-on-surface-variant uppercase ml-0.5">R$</label>
                    <input 
                      type="number"
                      step="0.01"
                      className="h-10 px-2 bg-surface-container-lowest border border-outline rounded-lg text-xs"
                      value={currentService.price}
                      onChange={e => setCurrentService({...currentService, price: parseFloat(e.target.value) || 0})}
                    />
                  </div>
                  <div className="md:col-span-12 flex justify-end mt-2">
                    <button 
                      type="button"
                      onClick={addService}
                      className="bg-primary text-on-primary px-4 h-10 rounded-lg flex items-center justify-center gap-2 font-bold text-xs hover:opacity-90 tracking-tight"
                    >
                      <Plus size={16} /> Adicionar Serviço
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex-1 min-h-[150px] border-2 border-dashed border-outline-variant rounded-xl overflow-hidden bg-surface-container-low/20 flex flex-col">
                {services.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center text-on-surface-variant/40 text-xs font-semibold p-8 text-center italic">
                    Nenhum serviço adicionado. Adicione serviços acima.
                  </div>
                ) : (
                  <div className="p-2 space-y-2 flex-1">
                    {services.map((s) => {
                      const editingOrder = orders.find(o => o.id === editingOrderId);
                      const isExecuting = s.status === 'Em Execução';
                      const isFinished = s.status === 'Finalizado';
                      
                      return (
                        <div key={s.id} className="bg-surface-container-lowest border border-outline p-3 rounded-lg flex items-center justify-between group shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-on-surface">{s.description}</span>
                              {isExecuting && (
                                <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-black flex items-center gap-1">
                                  <Timer size={8} /> EM EXECUÇÃO
                                </span>
                              )}
                              {isFinished && (
                                <span className="text-[9px] bg-green-50 text-green-600 border border-green-100 px-1.5 py-0.5 rounded-full font-black flex items-center gap-1">
                                  <CheckCircle2 size={8} /> FINALIZADO
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-on-surface-variant uppercase font-bold tracking-tight">
                              {s.category} • {s.hours}h • R$ {(s.price || 0).toFixed(2)} • {mechanics.find(m => m.id === s.mechanicId)?.name || 'Não atribuído'}
                              {s.realizedMinutes && ` • Realizado: ${Math.floor(s.realizedMinutes / 60)}h ${s.realizedMinutes % 60}m`}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {editingOrder?.status === 'Em Serviço' && isExecuting && (
                              <button 
                                type="button"
                                disabled={isFinishing === s.id}
                                onClick={() => handleFinishService(editingOrder.id, s.id)}
                                className={`text-[10px] font-black px-3 py-1.5 rounded-lg shadow-sm uppercase tracking-tighter transition-all ${
                                  isFinishing === s.id 
                                    ? 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed opacity-70' 
                                    : 'bg-status-preventive text-white hover:brightness-110 active:scale-95'
                                }`}
                              >
                                {isFinishing === s.id ? 'Finalizando...' : 'Finalizar Serviço'}
                              </button>
                            )}

                            {editingOrder?.status === 'Em Serviço' && !isExecuting && !isFinished && !services.some(ser => ser.status === 'Em Execução') && (
                              <button 
                                type="button"
                                onClick={() => {
                                  setPendingSelectionOrder(editingOrder);
                                  setIsServiceSelectionOpen(true);
                                }}
                                className="text-[10px] font-black bg-primary text-white px-3 py-1.5 rounded-lg shadow-sm hover:brightness-110 uppercase tracking-tighter active:scale-95 transition-all"
                              >
                                Iniciar Serviço
                              </button>
                            )}

                            {!editingOrderId && (
                              <button 
                                type="button" 
                                onClick={() => removeService(s.id)}
                                className="p-2 text-on-surface-variant hover:text-error hover:bg-error/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {services.length > 0 && (
                  <div className="bg-surface-container border-t border-outline p-3 flex justify-between items-center text-xs font-bold mt-auto shrink-0 min-h-[40px]">
                    <span className="text-on-surface-variant uppercase">Total de Serviços:</span>
                    <span className="text-status-preventive text-sm font-black">
                      R$ {services.reduce((total, s) => total + (s.price || 0), 0).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Anexos */}
            <div className="bg-surface-container-lowest p-6 rounded-2xl border border-outline flex flex-col gap-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-outline pb-2">
                <h3 className="text-sm font-black uppercase tracking-tight text-on-surface">Anexos (Comprovantes, NF, Requisições)</h3>
                <div className="relative">
                  <input 
                    type="file" 
                    multiple 
                    id="file-upload" 
                    className="hidden" 
                    onChange={handleFileChange} 
                    accept="image/*,application/pdf"
                  />
                  <label 
                    htmlFor="file-upload"
                    className="flex items-center gap-2 cursor-pointer bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors uppercase tracking-tight"
                  >
                    <Plus size={16} /> Adicionar Anexo
                  </label>
                </div>
              </div>

              {attachments.length === 0 ? (
                 <div className="h-20 flex items-center justify-center text-on-surface-variant/40 text-xs font-semibold p-4 text-center italic border-2 border-dashed border-outline-variant rounded-xl bg-surface-container-low/20">
                   Nenhum anexo adicionado.
                 </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {attachments.map((file) => (
                    <div key={file.id} className="relative bg-surface-container-lowest border border-outline p-2 rounded-lg flex items-center gap-2 group shadow-sm transition-shadow hover:shadow-md">
                      <a href={file.dataUrl} download={file.name} className="flex flex-row items-center gap-2 min-w-0 flex-1 hover:opacity-80 w-full">
                        <div className="w-10 h-10 rounded shrink-0 bg-surface-container-high flex items-center justify-center overflow-hidden">
                          {file.type.startsWith('image/') ? (
                            <img src={file.dataUrl} alt={file.name} className="object-cover w-full h-full" />
                          ) : (
                            <FileText size={16} className="text-on-surface-variant" />
                          )}
                        </div>
                        <div className="flex flex-col min-w-0 pr-6 w-full">
                          <span className="text-[10px] font-bold text-on-surface truncate" title={file.name}>{file.name}</span>
                          <span className="text-[8px] text-on-surface-variant uppercase">{(file.size / 1024).toFixed(1)} KB</span>
                        </div>
                      </a>
                      <button
                        type="button"
                        onClick={() => removeAttachment(file.id)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-error/10 text-error hover:bg-error hover:text-white rounded-md opacity-0 group-hover:opacity-100 transition-all shadow-sm z-10"
                        title="Remover anexo"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-outline">
            <h3 className="text-sm font-bold tracking-tight text-on-surface mb-3">Registro de Tempos (Status)</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {COLUMNS.map((status) => {
                const order = editingOrderId ? orders.find(o => o.id === editingOrderId) : null;
                let duration = order?.durations[status] || 0;
                
                // Add real-time elapsed time if this is the active status
                if (order && order.status === status && status !== 'Finalizados') {
                  if (status === 'Em Serviço') {
                    duration = calculateTotalWorkedSeconds(order.timeBlocks, now);
                  } else {
                    const elapsedSinceLastChange = Math.floor((now - (order.lastStatusChange || now)) / 1000);
                    duration += Math.max(0, elapsedSinceLastChange);
                  }
                } else if (order && status === 'Em Serviço') {
                  duration = calculateTotalWorkedSeconds(order.timeBlocks, now);
                }

                return (
                  <div key={status} className="bg-surface-container/30 border border-outline p-2 rounded-lg flex flex-col gap-0.5">
                    <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-tight">{status}</span>
                    <span className="text-xs font-mono font-bold text-primary">{formatDuration(duration)}</span>
                  </div>
                );
              })}
            </div>
            
            {editingOrderId && orders.find(o => o.id === editingOrderId)?.timeBlocks && (
              <div className="mt-4">
                <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-2">Blocos de Trabalho Detalhados (Em Serviço)</h4>
                <div className="bg-surface-container-low border border-outline rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-surface-container-high border-b border-outline">
                      <tr>
                        <th className="p-2 font-bold text-on-surface-variant uppercase tracking-tight">Mecânico</th>
                        <th className="p-2 font-bold text-on-surface-variant uppercase tracking-tight">Ação</th>
                        <th className="p-2 font-bold text-on-surface-variant uppercase tracking-tight">Tipo</th>
                        <th className="p-2 font-bold text-on-surface-variant uppercase tracking-tight">Início</th>
                        <th className="p-2 font-bold text-on-surface-variant uppercase tracking-tight">Fim</th>
                        <th className="p-2 font-bold text-on-surface-variant uppercase tracking-tight">Real</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline">
                      {orders.find(o => o.id === editingOrderId)?.timeBlocks?.map(tb => {
                        const endTime = tb.endTime || now;
                        const durationSecs = Math.max(0, Math.floor((endTime - tb.startTime) / 1000));
                        return (
                          <tr key={tb.id} className="hover:bg-surface-container transition-colors">
                            <td className="p-2 text-on-surface font-medium truncate max-w-[100px]">{tb.mechanicId || 'N/A'}</td>
                            <td className="p-2 text-on-surface-variant max-w-[120px] truncate">{tb.action}</td>
                            <td className="p-2">
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter ${
                                tb.timeType.includes('Extra') ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'
                              }`}>
                                {tb.timeType}
                              </span>
                            </td>
                            <td className="p-2 text-on-surface-variant font-mono">{new Date(tb.startTime).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</td>
                            <td className="p-2 text-on-surface-variant font-mono">{tb.endTime ? new Date(tb.endTime).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'Em andamento'}</td>
                            <td className="p-2 font-mono font-bold text-primary">{formatDuration(durationSecs)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-6 border-t border-outline">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-8 h-11 text-sm font-bold text-on-surface-variant hover:bg-surface-container rounded-lg border border-outline transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit"
              className="px-8 h-11 text-sm font-bold bg-primary text-on-primary rounded-lg shadow-lg hover:brightness-110 transition-all"
            >
              {editingOrderId ? 'Salvar Alterações' : 'Criar Ordem de Serviço'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isServiceSelectionOpen}
        onClose={() => {
          setIsServiceSelectionOpen(false);
          setPendingSelectionOrder(null);
        }}
        title="Selecione o Serviço para Iniciar"
        maxWidth="max-w-md"
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm text-on-surface-variant font-medium">
            Selecione qual item da lista de serviços será executado agora para iniciar a contagem.
          </p>
          <div className="flex flex-col gap-2">
            {pendingSelectionOrder?.services?.map(s => (
              <button
                key={s.id}
                disabled={s.status === 'Finalizado'}
                onClick={() => handleStartService(s.id)}
                className={`w-full p-4 border rounded-xl flex items-center justify-between text-left transition-all ${
                  s.status === 'Finalizado' 
                    ? 'bg-surface-container-low border-outline-variant opacity-50 grayscale' 
                    : 'bg-surface-container-lowest border-outline hover:border-primary hover:shadow-md'
                }`}
              >
                <div className="flex flex-col">
                  <span className="text-sm font-bold text-on-surface">{s.description}</span>
                  <span className="text-[10px] font-black text-on-surface-variant uppercase">{s.category} • {s.hours}h</span>
                </div>
                {s.status === 'Finalizado' ? <CheckCircle2 size={16} className="text-status-preventive" /> : <Plus size={16} className="text-primary" />}
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <AnimatePresence>
        {motivationMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] w-full max-w-sm"
          >
            <div className="bg-green-600 text-white p-4 rounded-2xl shadow-2xl border-2 border-white/20 flex items-center gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center shrink-0">
                <CheckCircle2 size={28} />
              </div>
              <p className="text-sm font-black leading-tight">{motivationMessage}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function KpiSmall({ title, value, icon: Icon, color }: any) {
  return (
    <div className="bg-surface-container-lowest border border-outline rounded-xl p-5 flex items-center justify-between shadow-sm transition-all hover:shadow-md hover:scale-[1.02] active:scale-[0.98]">
      <div>
        <p className="text-[10px] font-black text-on-surface-variant uppercase tracking-widest mb-1">{title}</p>
        <p className={`text-3xl font-black tracking-tighter ${title === 'CRÍTICAS' ? 'text-error' : 'text-on-surface'}`}>{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} shadow-sm`}>
        <Icon size={24} />
      </div>
    </div>
  );
}

function KanbanColumn({ status, orders, onEditOrder, now }: { status: ServiceOrderStatus; orders: ServiceOrder[]; onEditOrder: (order: ServiceOrder) => void; now: number; key?: React.Key }) {
  const statusColors: Record<string, string> = {
    'Aguardando': 'bg-on-surface-variant',
    'Em Serviço': 'bg-primary',
    'Aguardando Peças': 'bg-status-pending',
    'Finalizados': 'bg-status-preventive',
    'Ocorrências': 'bg-error',
  };

  return (
    <div className="min-w-[320px] flex-1 flex flex-col bg-surface-container rounded-xl border border-outline overflow-hidden shadow-sm">
      <div className="p-4 border-b border-outline bg-surface-container-lowest flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
          <h3 className="text-xs font-bold text-on-surface uppercase tracking-tight">{status}</h3>
        </div>
        <span className="bg-surface-container-highest text-on-surface-variant text-[10px] font-black px-2.5 py-0.5 rounded-full">
          {orders.length}
        </span>
      </div>
      
      <Droppable droppableId={status}>
        {(provided) => (
          <div 
            {...provided.droppableProps}
            ref={provided.innerRef}
            className="flex-1 p-3 overflow-y-auto space-y-3 min-h-[100px]"
          >
            {orders.map((order, index) => (
              <KanbanCard key={order.id} order={order} index={index} onEdit={onEditOrder} now={now} />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
}

const KanbanCard = React.memo(({ order, index, onEdit, now }: { order: ServiceOrder; index: number; onEdit: (order: ServiceOrder) => void; now: number; key?: React.Key }) => {
  const estHours = parseFloat(order.estimatedHours?.replace('h', '') || '0');
  const estSeconds = Math.round(estHours * 3600);
  const realSeconds = calculateTotalWorkedSeconds(order.timeBlocks, now);
  const isOvertime = order.status === 'Em Serviço' && realSeconds > estSeconds;

  const activeTimeBlock = order.timeBlocks?.find(tb => !tb.endTime);
  const isWknd = needsWeekendTrigger(new Date(now));
  const isOt = needsOvertimeTrigger(new Date(now));
  const needsAction = (isWknd || isOt) && !activeTimeBlock && order.status === 'Em Serviço';
  const actionText = isWknd ? 'Trabalho no Fim de Semana' : 'Iniciar Hora Extra';

  const handleAction = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const action = isWknd ? 'Gatilho Fim de Semana' : 'Gatilho Extensão';
    const timeType: TimeBlockType = isWknd ? 'Hora Extra 100%' : 'Hora Extra';
    const tb = generateTimeBlock(action, Date.now(), timeType, order.technician);
    // this would need updateOrder which isn't accessible here, so let's trigger it.
    // wait, we can't easily updateOrder here without passing it.
    window.dispatchEvent(new CustomEvent('create-timeblock', { detail: { orderId: order.id, tb } }));
  };

  return (
    <Draggable draggableId={order.id} index={index}>
      {(provided, snapshot) => (
        <div 
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={() => onEdit(order)}
          style={{ 
            ...provided.draggableProps.style,
            willChange: 'transform, opacity',
            transform: provided.draggableProps.style?.transform,
          }}
          className={`bg-surface-container-lowest p-2 rounded-lg border group select-none active:scale-[0.98] cursor-pointer flex flex-col gap-2 relative overflow-hidden transition-all duration-200 ${
            snapshot.isDragging ? 'shadow-2xl z-50 ring-2 ring-primary border-primary' : ''
          } ${
            isOvertime ? 'border-error bg-red-50 shadow-lg shadow-error/10' : 'border-outline hover:shadow-lg'
          }`}
        >
          {needsAction && (
             <div className="absolute top-0 left-0 right-0 z-10 flex justify-center mt-1">
                <button
                   onClick={handleAction}
                   className="bg-primary text-white text-[9px] font-black uppercase px-2 py-1 rounded shadow-lg animate-pulse"
                >
                   {actionText}
                </button>
             </div>
          )}

          {/* Faixa de Destaque por Prioridade */}
          <div className={`absolute top-0 left-0 bottom-0 w-1 pt-4 ${
            isOvertime ? 'bg-error shadow-[2px_0_10px_rgba(239,68,68,0.5)]' : 
            order.priority === 'Urgente' ? 'bg-error' : 'bg-primary/20'
          }`} />

          <div className={`flex items-start justify-between gap-1.5 ml-1 ${needsAction ? 'mt-4' : ''}`}>
            <div className="flex flex-col min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h4 className="text-[12px] font-black text-[#101828] leading-tight truncate uppercase tracking-tighter">{order.vehicle}</h4>
                {isOvertime && <AlertCircle size={10} className="text-error shrink-0" />}
              </div>
              <p className="text-[9px] font-bold text-on-surface-variant uppercase truncate tracking-tight mt-0.5">{order.vehicleModel}</p>
            </div>
            
            <div className="flex flex-col items-end gap-1 shrink-0">
               <div className="flex items-center gap-1 text-primary font-black text-[9px] bg-primary/5 px-2 py-0.5 rounded-full border border-primary/10">
                 <Clock size={8} className={isOvertime ? 'text-error' : ''} />
                 <span className={isOvertime ? 'text-error' : ''}>
                   {formatDuration(order.status === 'Em Serviço' ? realSeconds : (order.durations[order.status as keyof typeof order.durations] || 0) + (order.status === 'Finalizados' ? 0 : Math.floor((now - (order.lastStatusChange || now)) / 1000)))}
                 </span>
               </div>
               <span className={`text-[7px] font-black px-1.5 py-0.5 rounded-full uppercase tracking-widest border ${
                 isOvertime ? 'bg-error text-white border-error shadow-sm' :
                 order.priority === 'Urgente' ? 'bg-error/10 text-error border-error/20' : 'bg-surface-container-highest text-on-surface-variant border-outline'
               }`}>
                 {isOvertime ? 'ATRASADO' : order.priority}
               </span>
            </div>
          </div>

          <div className="flex flex-col gap-1 py-1.5 border-y border-outline-variant/20 ml-1">
            <p className="text-[10px] text-on-surface font-bold leading-snug line-clamp-2">{order.description}</p>
            <div className="flex items-center gap-1 flex-wrap">
               <span className="text-[8px] font-black text-primary uppercase tracking-tighter bg-primary/5 px-1.5 py-0.5 rounded border border-primary/10">
                 CC: {order.costCenter}
               </span>
               <span className="text-[8px] font-black text-on-surface-variant/80 uppercase tracking-tighter bg-surface-container px-1.5 py-0.5 rounded">
                 {order.type}
               </span>
               {order.services && order.services.length > 0 && (
                 <span className="text-[8px] font-black text-status-preventive uppercase tracking-tighter bg-status-preventive/10 px-1.5 py-0.5 rounded border border-status-preventive/20">
                   R$ {order.services.reduce((acc, s) => acc + (s.price || 0), 0).toFixed(2)}
                 </span>
               )}
            </div>
          </div>

          <div className="flex items-center justify-between mt-1 ml-1">
            <div className="flex items-center gap-1 truncate max-w-[50%]">
               <div className="w-4 h-4 rounded-full bg-surface-container flex items-center justify-center shrink-0">
                 <User size={8} className="text-on-surface-variant" />
               </div>
               <span className="text-[9px] font-bold text-on-surface-variant truncate uppercase tracking-tight">{order.technician}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <div className="flex flex-col items-end">
                <span className="text-[7px] font-black text-on-surface-variant/50 uppercase tracking-tighter">Est: {order.estimatedHours || '0.0h'}</span>
                {order.status === 'Em Serviço' || order.status === 'Finalizados' ? (
                  <div className="flex items-center gap-0.5 text-status-preventive font-black text-[9px]">
                    <CheckCircle2 size={8} />
                    <span>{order.status === 'Finalizados' ? (order.realizedHours || '0.0h') : 
                      (realSeconds / 3600).toFixed(1) + 'h'}</span>
                  </div>
                ) : (
                  <span className="text-[9px] font-black text-on-surface-variant/40 italic">---</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </Draggable>
  );
});

