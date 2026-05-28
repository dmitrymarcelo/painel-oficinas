import React, { createContext, useContext, useState, useEffect } from 'react';
import { Mechanic } from '../types';
import { MOCK_MECHANICS } from '../constants';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebaseUtils';

interface MechanicContextType {
  mechanics: Mechanic[];
  loading: boolean;
  setMechanics: React.Dispatch<React.SetStateAction<Mechanic[]>>;
  addMechanic: (mechanic: Mechanic) => Promise<void>;
  updateMechanic: (id: string, mechanic: Partial<Mechanic>) => Promise<void>;
  deleteMechanic: (id: string) => Promise<void>;
}

const MechanicContext = createContext<MechanicContextType | undefined>(undefined);

export function MechanicProvider({ children }: { children: React.ReactNode }) {
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'mechanics'), orderBy('name', 'asc'));
    
    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({ ...doc.data() } as Mechanic));
        setMechanics(data);
        setLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'mechanics');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addMechanic = async (mechanic: Mechanic) => {
    try {
       await setDoc(doc(db, 'mechanics', mechanic.id), mechanic);
    } catch (error) {
       handleFirestoreError(error, OperationType.CREATE, `mechanics/${mechanic.id}`);
    }
  };

  const updateMechanic = async (id: string, updatedFields: Partial<Mechanic>) => {
    try {
      await updateDoc(doc(db, 'mechanics', id), updatedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `mechanics/${id}`);
    }
  };

  const deleteMechanic = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'mechanics', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `mechanics/${id}`);
    }
  };

  return (
    <MechanicContext.Provider value={{ mechanics, loading, setMechanics, addMechanic, updateMechanic, deleteMechanic }}>
      {children}
    </MechanicContext.Provider>
  );
}

export function useMechanics() {
  const context = useContext(MechanicContext);
  if (context === undefined) {
    throw new Error('useMechanics must be used within a MechanicProvider');
  }
  return context;
}
