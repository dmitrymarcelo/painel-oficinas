import React, { createContext, useContext, useState, useEffect } from 'react';
import { ServiceOrder } from '../types';
import { MOCK_SERVICE_ORDERS } from '../constants';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebaseUtils';

interface MaintenanceContextType {
  orders: ServiceOrder[];
  loading: boolean;
  setOrders: React.Dispatch<React.SetStateAction<ServiceOrder[]>>;
  addOrder: (order: ServiceOrder) => Promise<void>;
  updateOrder: (id: string, order: Partial<ServiceOrder>) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;
}

const MaintenanceContext = createContext<MaintenanceContextType | undefined>(undefined);

export function MaintenanceProvider({ children }: { children: React.ReactNode }) {
  const [orders, setOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'serviceOrders'), orderBy('lastStatusChange', 'desc'));
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data() } as ServiceOrder));
        setOrders(data);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'serviceOrders');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addOrder = async (order: ServiceOrder) => {
    try {
      await setDoc(doc(db, 'serviceOrders', order.id), order);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `serviceOrders/${order.id}`);
    }
  };

  const updateOrder = async (id: string, updatedFields: Partial<ServiceOrder>) => {
    try {
       await updateDoc(doc(db, 'serviceOrders', id), updatedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `serviceOrders/${id}`);
    }
  };

  const deleteOrder = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'serviceOrders', id));
    } catch (error) {
       handleFirestoreError(error, OperationType.DELETE, `serviceOrders/${id}`);
    }
  };

  return (
    <MaintenanceContext.Provider value={{ orders, loading, setOrders, addOrder, updateOrder, deleteOrder }}>
      {children}
    </MaintenanceContext.Provider>
  );
}

export function useMaintenance() {
  const context = useContext(MaintenanceContext);
  if (context === undefined) {
    throw new Error('useMaintenance must be used within a MaintenanceProvider');
  }
  return context;
}
