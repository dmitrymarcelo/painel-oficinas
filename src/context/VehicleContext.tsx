import React, { createContext, useContext, useState, useEffect } from 'react';
import { Vehicle } from '../types';
import { MOCK_VEHICLES } from '../constants';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebaseUtils';

interface VehicleContextType {
  vehicles: Vehicle[];
  loading: boolean;
  setVehicles: React.Dispatch<React.SetStateAction<Vehicle[]>>;
  addVehicle: (vehicle: Vehicle) => Promise<void>;
  addVehicles: (vehicles: Vehicle[]) => Promise<void>;
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
}

const VehicleContext = createContext<VehicleContextType | undefined>(undefined);

export function VehicleProvider({ children }: { children: React.ReactNode }) {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'vehicles'), orderBy('plate', 'asc'));
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data() } as Vehicle));
        setVehicles(data);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'vehicles');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addVehicle = async (vehicle: Vehicle) => {
    try {
      await setDoc(doc(db, 'vehicles', vehicle.id), vehicle);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `vehicles/${vehicle.id}`);
    }
  };

  const addVehicles = async (newVehicles: Vehicle[]) => {
    try {
      for (const v of newVehicles) {
        await setDoc(doc(db, 'vehicles', v.id), v);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'vehicles/bulk');
    }
  };

  const updateVehicle = async (id: string, updatedFields: Partial<Vehicle>) => {
    try {
      await updateDoc(doc(db, 'vehicles', id), updatedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `vehicles/${id}`);
    }
  };

  const deleteVehicle = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'vehicles', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `vehicles/${id}`);
    }
  };

  return (
    <VehicleContext.Provider value={{ vehicles, loading, setVehicles, addVehicle, addVehicles, updateVehicle, deleteVehicle }}>
      {children}
    </VehicleContext.Provider>
  );
}

export function useVehicles() {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
}
