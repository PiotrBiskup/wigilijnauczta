import { useEffect, useState } from 'preact/hooks';
import {
  collection, deleteDoc, deleteField, doc, getDocFromServer, onSnapshot, serverTimestamp,
  setDoc, addDoc, updateDoc, type Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import type { Answer, Dish, DishInput, Votes } from '../types';
import type { Person } from '../config';

const ms = (t: Timestamp | null | undefined) => (t ? t.toMillis() : Date.now());

/** Resolves true if the event id is readable (correct password), false on permission error. */
export async function checkEvent(eventId: string): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'events', eventId));
    return true;
  } catch (e: any) {
    if (e?.code === 'permission-denied') return false;
    throw e;
  }
}

export function useDishes(eventId: string) {
  const [dishes, setDishes] = useState<Dish[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => onSnapshot(collection(db, 'events', eventId, 'dishes'), snap => {
    const list = snap.docs.map(d => {
      const v = d.data({ serverTimestamps: 'estimate' });
      return { ...v, id: d.id, createdAt: ms(v.createdAt), updatedAt: ms(v.updatedAt) } as Dish;
    });
    list.sort((a, b) => a.createdAt - b.createdAt);
    setDishes(list);
  }, e => setError(e.message)), [eventId]);
  return { dishes, error };
}

export function useVotes(eventId: string) {
  const [votes, setVotes] = useState<Votes>({});
  useEffect(() => onSnapshot(collection(db, 'events', eventId, 'votes'), snap => {
    const v: Votes = {};
    snap.docs.forEach(d => { v[d.id] = (d.data().answers ?? {}) as Record<string, Answer>; });
    setVotes(v);
  }), [eventId]);
  return votes;
}

export async function addDish(eventId: string, me: Person, input: DishInput) {
  const ref = await addDoc(collection(db, 'events', eventId, 'dishes'), {
    ...input, createdBy: me, updatedBy: me, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDish(eventId: string, me: Person, id: string, input: DishInput) {
  await updateDoc(doc(db, 'events', eventId, 'dishes', id), { ...input, updatedBy: me, updatedAt: serverTimestamp() });
}

export async function removeDish(eventId: string, id: string) {
  await deleteDoc(doc(db, 'events', eventId, 'dishes', id));
}

export async function setAnswers(eventId: string, me: Person, answers: Record<string, Answer | null>) {
  // merge:true deep-merges the answers map, so concurrent clicks never overwrite each other
  const patch: Record<string, unknown> = {};
  for (const [id, a] of Object.entries(answers)) patch[id] = a ?? deleteField();
  await setDoc(doc(db, 'events', eventId, 'votes', me), { answers: patch, updatedAt: serverTimestamp() }, { merge: true });
}
