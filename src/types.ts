import type { CategoryId, Person, Unit } from './config';

export interface Dish {
  id: string;
  name: string;
  category: CategoryId;
  cook: Person;
  qty: number;
  unit: Unit;
  servings: number | null;
  illustration: string | null;
  tags: string[];
  note: string;
  createdBy: Person;
  updatedBy: Person;
  createdAt: number;
  updatedAt: number;
}

export type DishInput = Omit<Dish, 'id' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>;

export type Answer = 'yes' | 'no';
/** person → (dishId → answer) */
export type Votes = Record<string, Record<string, Answer>>;
