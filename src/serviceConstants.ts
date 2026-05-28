
export interface StandardService {
  description: string;
  category: string;
  estimatedHours: number;
}

export const STANDARD_SERVICES: StandardService[] = [
  // Mecânica
  { description: 'Troca de Óleo e Filtro do Motor', category: 'Mecânica', estimatedHours: 1.0 },
  { description: 'Revisão Geral (Óleos e Filtros)', category: 'Mecânica', estimatedHours: 2.5 },
  { description: 'Troca de Pastilhas de Freio (Eixo Dianteiro)', category: 'Mecânica', estimatedHours: 1.5 },
  { description: 'Troca de Discos e Pastilhas de Freio', category: 'Mecânica', estimatedHours: 2.0 },
  { description: 'Alinhamento e Balanceamento', category: 'Mecânica', estimatedHours: 1.0 },
  { description: 'Troca de Amortecedores Dianteiros', category: 'Mecânica', estimatedHours: 3.0 },
  { description: 'Troca de Amortecedores Traseiros', category: 'Mecânica', estimatedHours: 2.5 },
  { description: 'Substituição da Embreagem (Leve)', category: 'Mecânica', estimatedHours: 5.0 },
  { description: 'Substituição da Embreagem (Pesado)', category: 'Mecânica', estimatedHours: 10.0 },
  { description: 'Limpeza do Sistema de Arrefecimento', category: 'Mecânica', estimatedHours: 1.5 },
  { description: 'Troca de Correia Dentada e Tensores', category: 'Mecânica', estimatedHours: 4.0 },
  { description: 'Regulagem de Válvulas', category: 'Mecânica', estimatedHours: 2.0 },
  { description: 'Substituição de Turbo Compressor', category: 'Mecânica', estimatedHours: 6.0 },
  { description: 'Limpeza de Bicos Injetores', category: 'Mecânica', estimatedHours: 2.0 },
  
  // Elétrica
  { description: 'Troca de Bateria', category: 'Elétrica', estimatedHours: 0.5 },
  { description: 'Reparo de Alternador', category: 'Elétrica', estimatedHours: 3.0 },
  { description: 'Reparo de Motor de Partida', category: 'Elétrica', estimatedHours: 3.0 },
  { description: 'Diagnóstico de Injeção Eletrônica (Scanner)', category: 'Elétrica', estimatedHours: 1.0 },
  { description: 'Substituição de Lâmpadas (Geral)', category: 'Elétrica', estimatedHours: 0.3 },
  { description: 'Reparo de Chicote Elétrico (Simples)', category: 'Elétrica', estimatedHours: 2.0 },
  { description: 'Instalação de Rastreador / Telemetria', category: 'Elétrica', estimatedHours: 1.5 },

  // Pneus
  { description: 'Troca de Pneu (Unidade)', category: 'Pneus', estimatedHours: 0.5 },
  { description: 'Conserto de Pneu (Furo)', category: 'Pneus', estimatedHours: 0.5 },
  { description: 'Rodízio de Pneus', category: 'Pneus', estimatedHours: 1.0 },
  { description: 'Sulcagem de Pneus', category: 'Pneus', estimatedHours: 1.5 },

  // Hidráulica / Outros
  { description: 'Reparo de Pistão Hidráulico', category: 'Hidráulica', estimatedHours: 4.0 },
  { description: 'Troca de Óleo Hidráulico e Filtro', category: 'Hidráulica', estimatedHours: 2.0 },
  { description: 'Higienização de Ar Condicionado (Oxi-sanitização)', category: 'Outros', estimatedHours: 1.0 },
  { description: 'Troca de Filtro de Cabine', category: 'Outros', estimatedHours: 0.5 },
  { description: 'Lavagem Completa e Lubrificação', category: 'Outros', estimatedHours: 3.0 },
];
