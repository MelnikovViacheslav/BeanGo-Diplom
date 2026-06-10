import { apiRequest } from './client';
import type { Category, MenuItem, Topping, CupSizeOption } from '../types/menu';

type BackendSize = {
  id: number;
  cup_size_id: number;
  code: string;
  name: string;
  volume_l: number;
  price: number;
};

type BackendTopping = {
  id: number;
  name: string;
  price: number;
};

type BackendMenuItem = {
  id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  sizes: BackendSize[];
  toppings: BackendTopping[];
};

type BackendCategory = {
  id: number;
  name: string;
  description: string | null;
  items: BackendMenuItem[];
};

export async function getMenu(): Promise<Category[]> {
  const data = await apiRequest<BackendCategory[]>('/menu');

  return data.map((cat) => ({
    id: cat.id,
    name: cat.name,
    description: cat.description,
    items: cat.items.map<MenuItem>((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      imageUrl: item.image_url,
      sizes: (item.sizes || []).map<CupSizeOption>((s) => ({
        id: s.id,
        cupSizeId: s.cup_size_id,
        code: s.code,
        name: s.name,
        volume: Number(s.volume_l) || 0,
        price: Number(s.price) || 0,
      })),
      toppings: (item.toppings || []).map<Topping>((t) => ({
        id: t.id,
        name: t.name,
        price: Number(t.price) || 0,
      })),
    })),
  }));
}