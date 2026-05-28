import React, { createContext, useContext, useState, useEffect } from 'react';
import { SystemUser } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firebaseUtils';

interface UserContextType {
  users: SystemUser[];
  loading: boolean;
  addUser: (user: Omit<SystemUser, 'id'>) => Promise<void>;
  updateUser: (id: string, user: Partial<SystemUser>) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'systemUsers'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, 
      async (snapshot) => {
        if (snapshot.empty) {
          const id = 'user_admin_default';
          try {
            await setDoc(doc(db, 'systemUsers', id), {
              id,
              name: 'Administrador Oficina',
              email: 'admin@oficina.com',
              role: 'Admin',
              status: 'Ativo',
              password: '123'
            });
          } catch (e) {
            console.error("Error auto-seeding default admin:", e);
          }
          return;
        }
        const data = snapshot.docs.map(doc => ({ ...doc.data() } as SystemUser));
        setUsers(data);
        setLoading(false);
      },
      (error) => {
        console.error("Firestore listening error (systemUsers):", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const addUser = async (user: Omit<SystemUser, 'id'>) => {
    try {
       const id = `user_${Date.now()}`;
       await setDoc(doc(db, 'systemUsers', id), { ...user, id });
    } catch (error) {
       handleFirestoreError(error, OperationType.CREATE, `systemUsers`);
    }
  };

  const updateUser = async (id: string, updatedFields: Partial<SystemUser>) => {
    try {
      await updateDoc(doc(db, 'systemUsers', id), updatedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `systemUsers/${id}`);
    }
  };

  const deleteUser = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'systemUsers', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `systemUsers/${id}`);
    }
  };

  return (
    <UserContext.Provider value={{ users, loading, addUser, updateUser, deleteUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useSystemUsers() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useSystemUsers must be used within a UserProvider');
  }
  return context;
}
