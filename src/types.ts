export type MaintenanceType = 'Preventiva' | 'Corretiva' | 'Tav' | 'Terceiro' | 'Ocorrência';
export type VehicleStatus = 'Ativo' | 'Em Manutenção' | 'Aguardando Peças' | 'Preventiva' | 'Corretiva' | 'Indisponível';
export type MechanicStatus = 'Em Serviço' | 'Disponível' | 'Folga';
export type ServiceOrderStatus = 'Aguardando' | 'Em Serviço' | 'Aguardando Peças' | 'Finalizados' | 'Ocorrências';

export interface Vehicle {
  id: string;
  plate: string;
  prefix?: string;
  brand?: string;
  model: string;
  year: number;
  km: number;
  fuelType?: 'Diesel' | 'Gasolina' | 'Flex' | 'Elétrico' | 'GNV';
  category?: string;
  costCenter?: string;
  status: VehicleStatus;
  lastService: string;
  nextService: string;
}

export interface Mechanic {
  id: string;
  name: string;
  employeeId: string;
  status: MechanicStatus;
  specialties: string[];
  seniority: 'Júnior' | 'Pleno' | 'Sênior' | 'Master';
  shift: 'Matutino' | 'Vespertino' | 'Noturno' | 'Comercial' | '07:30 - 17:30' | '12:00 - 22:00';
  hourlyTarget: number;
  productivity: number;
  currentOS?: string;
  currentTask?: string;
  avatar: string;
  returnDate?: string;
  phone: string;
  email?: string;
  cnh?: string;
  address?: string;
  baseSalary?: number;
  joinedAt: string;
}

export interface ServiceTimeDurations {
  Aguardando: number; // in seconds
  'Em Serviço': number;
  'Aguardando Peças': number;
  Finalizados: number;
  Ocorrências: number;
}

export type TimeBlockType = 'Tempo Normal' | 'Hora Extra' | 'Hora Extra 100%';

export interface TimeBlock {
  id: string;
  action: string;
  startTime: number;
  endTime?: number;
  timeType: TimeBlockType;
  mechanicId?: string;
}

export interface ServiceItem {
  id: string;
  description: string;
  category: string;
  hours: number;
  price?: number;
  serviceTypeId?: string;
  mechanicId: string;
  status?: 'Aguardando' | 'Em Execução' | 'Finalizado';
  startedAt?: number;
  finishedAt?: number;
  realizedMinutes?: number;
}

export interface ServiceType {
  id: string;
  description: string;
  category: string;
  estimatedHours: number;
  price: number;
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Viewer';
  status: 'Ativo' | 'Inativo';
  password?: string;
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  type: string;
  dataUrl: string; // Base64 encoded file content
  createdAt: number;
}

export interface ServiceOrder {
  id: string;
  vehicle: string;
  vehicleModel?: string;
  vehicleCategory?: string;
  costCenter?: string;
  technician: string;
  type: MaintenanceType;
  priority?: string;
  workshop?: string;
  status: ServiceOrderStatus;
  lastStatusChange: number; // timestamp
  description: string;
  partsRequested?: string;
  estimatedHours?: string;
  realizedHours?: string;
  createdAt: string; // ISO date or formatted
  durations: ServiceTimeDurations;
  timeBlocks?: TimeBlock[];
  services?: ServiceItem[];
  attachments?: Attachment[];
  activeServiceId?: string | null;
  finalizedAt?: number; // timestamp when the OS was moved to "Finalizados"
}


export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: number;
  read: boolean;
  link?: string;
  userId: string;
}
