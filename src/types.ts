/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FurnitureItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  minStock: number;
  location: string;
  image: string;
  description: string;
  isActive: boolean;
}

export interface CartItem {
  product: FurnitureItem;
  quantity: number;
}

export interface Client {
  rut: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  commune: string;
}

export interface QuotationLine {
  item: FurnitureItem;
  quantity: number;
  customPrice?: number;
}

export interface Quotation {
  id: string;
  client: Client | null;
  lines: QuotationLine[];
  validityDays: number;
  applyIva: boolean;
  status: 'Draft' | 'Sent';
  createdAt: string;
}

export interface Dispatch {
  id: string;
  clientName: string;
  clientPhone: string;
  address: string;
  commune: string;
  timeWindow: string;
  status: 'Pendiente' | 'En Ruta' | 'Entregado' | 'Incidencia';
  driverReport?: {
    signature?: string;
    photoSimulatorUrl?: string;
    notes?: string;
    incidentType?: string;
  };
}

export interface UserRoleProfile {
  id: string;
  name: string;
  email: string;
  role: 'Administrador' | 'Bodeguero' | 'Vendedor' | 'Chofer';
  status: 'Activo' | 'Inactivo';
  password?: string;
}
