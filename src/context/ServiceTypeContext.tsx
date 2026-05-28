import React, { createContext, useContext, useState, useEffect } from 'react';
import { ServiceType } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, orderBy, getDocs } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebaseUtils';

interface ServiceTypeContextType {
  serviceTypes: ServiceType[];
  loading: boolean;
  addServiceType: (serviceType: Omit<ServiceType, 'id'>) => Promise<void>;
  updateServiceType: (id: string, serviceType: Partial<ServiceType>) => Promise<void>;
  deleteServiceType: (id: string) => Promise<void>;
}

const ServiceTypeContext = createContext<ServiceTypeContextType | undefined>(undefined);

const SEED_SERVICES = [
  // --- Lubrificação e Filtros ---
  { description: 'Troca de Óleo e Filtro do Motor', category: 'Lubrificação', estimatedHours: 1.0, price: 150.0 },
  { description: 'Troca de Óleo do Câmbio', category: 'Lubrificação', estimatedHours: 1.5, price: 120.0 },
  { description: 'Troca de Óleo do Diferencial', category: 'Lubrificação', estimatedHours: 1.0, price: 100.0 },
  { description: 'Troca do Filtro de Ar do Motor', category: 'Lubrificação', estimatedHours: 0.5, price: 30.0 },
  { description: 'Troca do Filtro de Combustível', category: 'Lubrificação', estimatedHours: 0.5, price: 45.0 },
  { description: 'Troca do Filtro Secador de Ar', category: 'Lubrificação', estimatedHours: 0.5, price: 60.0 },
  { description: 'Engraxamento Geral de Pinos e Articulações', category: 'Lubrificação', estimatedHours: 1.5, price: 120.0 },

  // --- Motor e Injeção Diesel ---
  { description: 'Revisão Geral do Motor (Óleos, Filtros, Correias)', category: 'Mecânica Motor', estimatedHours: 3.5, price: 550.0 },
  { description: 'Troca de Correia Dentada e Tensores', category: 'Mecânica Motor', estimatedHours: 4.0, price: 450.0 },
  { description: 'Regulagem de Válvulas e Injetores', category: 'Mecânica Motor', estimatedHours: 3.0, price: 350.0 },
  { description: 'Substituição de Turbo Compressor', category: 'Mecânica Motor', estimatedHours: 6.0, price: 850.0 },
  { description: 'Reparo na Bomba Injetora / Alta Pressão', category: 'Mecânica Motor', estimatedHours: 6.0, price: 900.0 },
  { description: 'Limpeza e Teste de Bicos Injetores', category: 'Mecânica Motor', estimatedHours: 2.5, price: 280.0 },
  { description: 'Recondicionamento / Retífica de Motor', category: 'Mecânica Motor', estimatedHours: 40.0, price: 6000.0 },
  { description: 'Troca da Junta do Cabeçote', category: 'Mecânica Motor', estimatedHours: 8.0, price: 1200.0 },
  { description: 'Limpeza do Sistema de Arrefecimento e Troca de Fluido', category: 'Mecânica Motor', estimatedHours: 2.0, price: 200.0 },
  { description: 'Substituição de Bomba d\'Água', category: 'Mecânica Motor', estimatedHours: 3.5, price: 380.0 },

  // --- Transmissão e Embreagem ---
  { description: 'Substituição da Embreagem (Leve)', category: 'Transmissão', estimatedHours: 5.0, price: 600.0 },
  { description: 'Substituição da Embreagem (Pesado)', category: 'Transmissão', estimatedHours: 8.0, price: 1200.0 },
  { description: 'Reparo no Cilindro Mestre/Escravo de Embreagem', category: 'Transmissão', estimatedHours: 2.5, price: 250.0 },
  { description: 'Manutenção Preventiva de Caixa de Câmbio', category: 'Transmissão', estimatedHours: 4.0, price: 700.0 },
  { description: 'Recondicionamento Completo de Caixa de Câmbio', category: 'Transmissão', estimatedHours: 24.0, price: 3500.0 },
  { description: 'Reparo / Troca de Cardan e Cruzetas', category: 'Transmissão', estimatedHours: 3.0, price: 350.0 },

  // --- Freios e Sistema Pneumático ---
  { description: 'Troca de Lonas e Tambores de Freio (Por Eixo)', category: 'Freios', estimatedHours: 2.5, price: 300.0 },
  { description: 'Troca de Pastilhas e Discos de Freio (Por Eixo)', category: 'Freios', estimatedHours: 2.0, price: 250.0 },
  { description: 'Regulagem de Freios Catraca Automática/Manual', category: 'Freios', estimatedHours: 1.0, price: 100.0 },
  { description: 'Revisão de Válvulas Pneumáticas (APU, 4 Vias, etc.)', category: 'Pneumática', estimatedHours: 3.0, price: 380.0 },
  { description: 'Troca do Compressor de Ar', category: 'Pneumática', estimatedHours: 4.0, price: 500.0 },
  { description: 'Reparo em Cuicas de Freio', category: 'Pneumática', estimatedHours: 1.5, price: 180.0 },
  { description: 'Remendo e Troca de Mangueiras Pneumáticas', category: 'Pneumática', estimatedHours: 1.0, price: 80.0 },

  // --- Suspensão e Direção ---
  { description: 'Troca de Amortecedores Dianteiros/Traseiros', category: 'Suspensão', estimatedHours: 3.0, price: 350.0 },
  { description: 'Arqueamento de Molas (Feixe)', category: 'Suspensão', estimatedHours: 4.0, price: 400.0 },
  { description: 'Substituição de Bolsas Pneumáticas (Suspensão a Ar)', category: 'Suspensão', estimatedHours: 2.0, price: 200.0 },
  { description: 'Troca de Pinos, Buchas e Molas', category: 'Suspensão', estimatedHours: 5.0, price: 500.0 },
  { description: 'Alinhamento a Laser (Veículos Pesados)', category: 'Direção', estimatedHours: 1.5, price: 150.0 },
  { description: 'Balanceamento de Rodas (Por Roda)', category: 'Direção', estimatedHours: 0.5, price: 40.0 },
  { description: 'Reparo na Caixa de Direção Hidráulica', category: 'Direção', estimatedHours: 6.0, price: 800.0 },
  { description: 'Troca de Terminais e Barras de Direção', category: 'Direção', estimatedHours: 2.5, price: 250.0 },

  // --- Elétrica e Eletrônica ---
  { description: 'Diagnóstico Computadorizado (Scanner)', category: 'Elétrica', estimatedHours: 1.0, price: 150.0 },
  { description: 'Troca de Bateria', category: 'Elétrica', estimatedHours: 0.5, price: 50.0 },
  { description: 'Recondicionamento de Alternador', category: 'Elétrica', estimatedHours: 3.0, price: 300.0 },
  { description: 'Recondicionamento de Motor de Partida', category: 'Elétrica', estimatedHours: 3.0, price: 300.0 },
  { description: 'Reparo Curto-Circuito / Chicote Elétrico', category: 'Elétrica', estimatedHours: 4.0, price: 400.0 },
  { description: 'Manutenção Iluminação Externa (Fárois, Lanternas)', category: 'Elétrica', estimatedHours: 1.0, price: 80.0 },
  { description: 'Instalação/Manutenção de Rastreador e Telemetria', category: 'Eletrônica', estimatedHours: 2.0, price: 200.0 },
  { description: 'Reparo em Módulos Eletrônicos (ECU/ECM)', category: 'Eletrônica', estimatedHours: 5.0, price: 800.0 },

  // --- Hidráulica e Implementos (Guindastes, Muncks, Betoneiras, etc.) ---
  { description: 'Reparo de Pistão/Cilindro Hidráulico (Troca de Reparo)', category: 'Hidráulica', estimatedHours: 4.0, price: 450.0 },
  { description: 'Troca de Óleo Hidráulico e Filtro de Linha', category: 'Hidráulica', estimatedHours: 2.0, price: 200.0 },
  { description: 'Confecção / Prensagem de Mangueira Hidráulica', category: 'Hidráulica', estimatedHours: 1.0, price: 120.0 },
  { description: 'Manutenção em Comando Hidráulico', category: 'Hidráulica', estimatedHours: 5.0, price: 600.0 },
  { description: 'Lubrificação e Revisão de Implemento (Munck/Guindaste)', category: 'Hidráulica', estimatedHours: 3.0, price: 350.0 },
  
  // --- Borracharia ---
  { description: 'Montagem e Desmontagem de Pneu', category: 'Pneus', estimatedHours: 0.5, price: 40.0 },
  { description: 'Conserto de Pneu (Remendo a Quente/Frio)', category: 'Pneus', estimatedHours: 1.0, price: 60.0 },
  { description: 'Rodízio de Pneus (Cavalo/Carreta)', category: 'Pneus', estimatedHours: 1.5, price: 100.0 },
  { description: 'Ressulcagem de Pneus', category: 'Pneus', estimatedHours: 1.0, price: 80.0 },

  // --- Ar-Condicionado e Cabine ---
  { description: 'Carga de Gás Refrigerante do Ar-Condicionado', category: 'Ar-Condicionado', estimatedHours: 1.5, price: 250.0 },
  { description: 'Higienização e Troca do Filtro de Cabine', category: 'Ar-Condicionado', estimatedHours: 1.0, price: 120.0 },
  { description: 'Reparo no Compressor do Ar-Condicionado', category: 'Ar-Condicionado', estimatedHours: 4.0, price: 450.0 },
  { description: 'Substituição de Vidro Parabrisa', category: 'Cabine', estimatedHours: 3.0, price: 300.0 },
  { description: 'Reparo em Máquina de Vidro Elétrico', category: 'Cabine', estimatedHours: 2.0, price: 180.0 },

  // --- Funilaria e Pintura ---
  { description: 'Recuperação de Para-choque', category: 'Funilaria', estimatedHours: 4.0, price: 400.0 },
  { description: 'Pintura de Roda (Por Unidade)', category: 'Pintura', estimatedHours: 1.0, price: 80.0 },
  { description: 'Retoque de Pintura Cabine', category: 'Pintura', estimatedHours: 6.0, price: 600.0 },

  // --- Inspeção e Outros ---
  { description: 'Inspeção Veicular Preventiva (Checklist Completo)', category: 'Inspeção', estimatedHours: 2.0, price: 180.0 },
  { description: 'Lavagem Completa (Chassi e Cabine)', category: 'Limpeza', estimatedHours: 2.0, price: 250.0 },
  { description: 'Socorro Mecânico (Hora Técnica Rota)', category: 'Socorro Terceiro', estimatedHours: 1.0, price: 200.0 },
  { description: 'Deslocamento / Guincho (Por Viagem)', category: 'Socorro Terceiro', estimatedHours: 1.0, price: 350.0 }
];

export function ServiceTypeProvider({ children }: { children: React.ReactNode }) {
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initData = async () => {
      try {
        const snap = await getDocs(collection(db, 'serviceTypes'));
        const existingDescriptions = new Set(snap.docs.map(doc => doc.data().description));
        
        for (const item of SEED_SERVICES) {
           if (!existingDescriptions.has(item.description)) {
              const id = `serv_${Date.now()}_${Math.random().toString(36).substring(2,9)}`;
              await setDoc(doc(db, 'serviceTypes', id), { ...item, id });
           }
        }
      } catch (e) {
        console.error("Error seeding service types:", e);
      }
    };
    initData();

    const q = query(collection(db, 'serviceTypes'), orderBy('category', 'asc'));
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data() } as ServiceType));
        // Sort by description locally to avoid needing a composite index
        data.sort((a, b) => a.description.localeCompare(b.description));
        setServiceTypes(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore listening error (serviceTypes):", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addServiceType = async (serviceType: Omit<ServiceType, 'id'>) => {
    try {
       const id = `serv_${Date.now()}`;
       await setDoc(doc(db, 'serviceTypes', id), { ...serviceType, id });
    } catch (error) {
       handleFirestoreError(error, OperationType.CREATE, `serviceTypes`);
    }
  };

  const updateServiceType = async (id: string, updatedFields: Partial<ServiceType>) => {
    try {
      await updateDoc(doc(db, 'serviceTypes', id), updatedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `serviceTypes/${id}`);
    }
  };

  const deleteServiceType = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'serviceTypes', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `serviceTypes/${id}`);
    }
  };

  return (
    <ServiceTypeContext.Provider value={{ serviceTypes, loading, addServiceType, updateServiceType, deleteServiceType }}>
      {children}
    </ServiceTypeContext.Provider>
  );
}

export function useServiceTypes() {
  const context = useContext(ServiceTypeContext);
  if (context === undefined) {
    throw new Error('useServiceTypes must be used within a ServiceTypeProvider');
  }
  return context;
}
