import { Vehicle, Mechanic, ServiceOrder } from './types';

export const MOCK_VEHICLES: Vehicle[] = [
  { id: '1', prefix: 'VOL-01', plate: 'ABC-1234', brand: 'Volvo', model: 'FH 460', year: 2022, km: 125400, fuelType: 'Diesel', category: 'Caminhão', costCenter: 'LOGÍSTICA', status: 'Ativo', lastService: '10/10/2023', nextService: '10/04/2024' },
  { id: '2', prefix: 'SCA-05', plate: 'XYZ-9876', brand: 'Scania', model: 'R500', year: 2021, km: 210550, fuelType: 'Diesel', category: 'Caminhão', costCenter: 'DISTRIBUIÇÃO', status: 'Em Manutenção', lastService: '15/09/2023', nextService: '-' },
  { id: '3', prefix: 'MB-12', plate: 'DEF-5678', brand: 'Mercedes-Benz', model: 'Actros 2651', year: 2023, km: 45200, fuelType: 'Diesel', category: 'Caminhão', costCenter: 'OPERACIONAL', status: 'Ativo', lastService: '05/11/2023', nextService: '05/05/2024' },
  { id: '4', prefix: 'VOL-08', plate: 'GHI-9012', brand: 'Volvo', model: 'VM 270', year: 2019, km: 350100, fuelType: 'Diesel', category: 'Caminhão', costCenter: 'INFRAESTRUTURA', status: 'Aguardando Peças', lastService: '20/10/2023', nextService: '-' },
  { id: '5', prefix: 'SCA-02', plate: 'JKL-3456', brand: 'Scania', model: 'G410', year: 2020, km: 280000, fuelType: 'Diesel', category: 'Caminhão', costCenter: 'FROTA LEVE', status: 'Ativo', lastService: '01/09/2023', nextService: '01/03/2024' },
  { id: '6', prefix: 'MB-07', plate: 'MNO-7890', brand: 'Mercedes-Benz', model: 'Atego 2426', year: 2018, km: 410200, fuelType: 'Diesel', category: 'Caminhão', costCenter: 'COLETA', status: 'Ativo', lastService: '10/02/2023', nextService: '10/08/2023' },
];

export const MOCK_MECHANICS: Mechanic[] = [
  { 
    id: 'TEC-042', 
    name: 'Carlos Silva', 
    employeeId: 'EMP-1020',
    status: 'Em Serviço', 
    specialties: ['Mecânica Diesel (Motores Pesados)'], 
    seniority: 'Sênior',
    shift: 'Comercial',
    hourlyTarget: 7.5,
    productivity: 92, 
    currentOS: '#OS-9921',
    currentTask: 'Troca de Transmissão - Volvo FH',
    avatar: 'https://images.unsplash.com/photo-1544723795-3fb6469f5b39?q=80&w=100&auto=format&fit=crop',
    phone: '(11) 98765-4321',
    joinedAt: '2021-03-15'
  },
  { 
    id: 'TEC-088', 
    name: 'Ana Mendes', 
    employeeId: 'EMP-1021',
    status: 'Disponível', 
    specialties: ['Eletricista Veicular'], 
    seniority: 'Pleno',
    shift: 'Matutino',
    hourlyTarget: 7.0,
    productivity: 85,
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=100&auto=format&fit=crop',
    phone: '(11) 91234-5678',
    joinedAt: '2022-06-10'
  },
  { 
    id: 'TEC-012', 
    name: 'Roberto Dias', 
    employeeId: 'EMP-1022',
    status: 'Em Serviço', 
    specialties: ['Mecânica Hidráulica'], 
    seniority: 'Master',
    shift: 'Vespertino',
    hourlyTarget: 6.5,
    productivity: 78,
    currentOS: '#OS-9945',
    currentTask: 'Reparo Bomba Inj. - Scania R450',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop',
    phone: '(11) 99887-7665',
    joinedAt: '2020-01-20'
  },
  { 
    id: 'TEC-105', 
    name: 'João Paulo', 
    employeeId: 'EMP-1023',
    status: 'Folga', 
    specialties: ['Mecânica Geral'], 
    seniority: 'Júnior',
    shift: 'Comercial',
    hourlyTarget: 8.0,
    productivity: 88,
    returnDate: '14/11',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop',
    phone: '(11) 94444-3333',
    joinedAt: '2023-11-01'
  }
];

export const MOCK_SERVICE_ORDERS: ServiceOrder[] = [
  { 
    id: 'OS-1777075673321', 
    vehicle: 'JXV-4239', 
    vehicleModel: 'CHEVROLET GM/MONTANA CONQUEST',
    technician: 'Não atribuído', 
    type: 'Corretiva', 
    priority: 'Normal',
    workshop: 'Oficina Pesada',
    status: 'Ocorrências', 
    lastStatusChange: Date.now() - (26 * 60 + 27) * 1000, 
    description: 'dsqsa',
    estimatedHours: '0.0h',
    realizedHours: '0.0h',
    createdAt: '24/04/2026',
    durations: { 
      Aguardando: 0, 
      'Em Serviço': 0, 
      'Aguardando Peças': 0, 
      Finalizados: 22 * 60, 
      Ocorrências: 26 * 60 + 27 
    }
  },
  { 
    id: 'OS-2023-441', 
    vehicle: 'ABC-1234', 
    vehicleModel: 'VOLVO FH 460',
    technician: 'J. Silva', 
    type: 'Preventiva', 
    priority: 'Normal',
    workshop: 'Oficina Central',
    status: 'Aguardando', 
    lastStatusChange: Date.now() - (75 * 60) * 1000, 
    description: 'Revisão 50.000km',
    estimatedHours: '4.0h',
    realizedHours: '0.0h',
    createdAt: '25/04/2026',
    durations: { 
      Aguardando: 75 * 60, 
      'Em Serviço': 0, 
      'Aguardando Peças': 0, 
      Finalizados: 0, 
      Ocorrências: 0 
    }
  }
];
