/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FurnitureItem, Client, Dispatch, UserRoleProfile } from './types';

export const INITIAL_PRODUCTS: FurnitureItem[] = [
  {
    id: 'p1',
    sku: 'SIL-ROB-01',
    name: 'Silla Comedor Roble Clásica',
    category: 'Sillas y Sillones',
    price: 85000,
    stock: 42,
    minStock: 10,
    location: 'A2-04',
    image: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=400',
    description: 'Silla de roble macizo con acabado natural, ensamblada con técnicas de espiga clásicas y tapizado de algodón de alta resistencia.',
    isActive: true
  },
  {
    id: 'p2',
    sku: 'MES-PIN-06',
    name: 'Mesa Comedor 6 Personas Pino',
    category: 'Mesas de Comedor',
    price: 350000,
    stock: 3,
    minStock: 5,
    location: 'B1-02',
    image: 'https://images.unsplash.com/photo-1577140917170-285929fb55b7?auto=format&fit=crop&q=80&w=400',
    description: 'Mesa de comedor rústica barnizada para 6 personas, hecha con pino radiata chileno de fuentes sostenibles.',
    isActive: true
  },
  {
    id: 'p3',
    sku: 'CAM-2PL-BD',
    name: 'Cama 2 Plazas Base Dividida',
    category: 'Camas',
    price: 280000,
    stock: 15,
    minStock: 5,
    location: 'C3-01',
    image: 'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&q=80&w=400',
    description: 'Base de cama dividida tapizada en Chenille gris oscuro con patas de madera noble torneadas.',
    isActive: true
  },
  {
    id: 'p4',
    sku: 'LIB-CAO-04',
    name: 'Librero Vertical Caoba',
    category: 'Almacenamiento',
    price: 145000,
    stock: 0,
    minStock: 4,
    location: 'D2-09',
    image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&q=80&w=400',
    description: 'Librero de caoba pulida con 5 repisas regulables y refuerzos metálicos interiores invisibles.',
    isActive: true
  },
  {
    id: 'p5',
    sku: 'CHST-001',
    name: 'Sofá Chesterfield',
    category: 'Sillas y Sillones',
    price: 850000,
    stock: 12,
    minStock: 3,
    location: 'A4-02',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=400',
    description: 'Clásico sofá Chesterfield de 3 cuerpos, tapizado en cuero genuino color marrón oscuro. Estructura de madera maciza, brazos enrollados y capitoné profundo.',
    isActive: true
  },
  {
    id: 'p6',
    sku: 'TRN-CH-001',
    name: 'Sillón Ejecutivo Nogal',
    category: 'Sillas y Sillones',
    price: 850000,
    stock: 8,
    minStock: 2,
    location: 'A4-05',
    image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=400',
    description: 'Sillón lounge ergonómico de madera de nogal pulida con terminaciones ultra-suaves de cuero premium negro.',
    isActive: true
  },
  {
    id: 'p7',
    sku: 'TRN-TB-042',
    name: 'Mesa Comedor Roble Macizo',
    category: 'Mesas de Comedor',
    price: 1200000,
    stock: 5,
    minStock: 2,
    location: 'B1-05',
    image: 'https://images.unsplash.com/photo-1530018607912-eff2df114f24?auto=format&fit=crop&q=80&w=400',
    description: 'Mesa robusta de roble macizo con capacidad para 8 personas, sellado con laca protectora contra derrames y rayaduras.',
    isActive: true
  },
  {
    id: 'p8',
    sku: 'TRN-SF-018',
    name: 'Sofá Modular Contemporáneo',
    category: 'Sillas y Sillones',
    price: 950000,
    stock: 2, // Poco stock!
    minStock: 3,
    location: 'A5-01',
    image: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?auto=format&fit=crop&q=80&w=400',
    description: 'Sofá modular moderno de dos cuerpos con relleno de plumas y tapiz tecnológico anti-manchas en color cemento claro.',
    isActive: true
  },
  {
    id: 'p9',
    sku: 'TRN-CH-088',
    name: 'Taburete Alto Clásico',
    category: 'Sillas y Sillones',
    price: 120000,
    stock: 22,
    minStock: 5,
    location: 'A2-12',
    image: 'https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&q=80&w=400',
    description: 'Taburete alto para barra de bar o cocina islote con estructura resistente de fresno torneado.',
    isActive: true
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    rut: '76.543.210-K',
    name: 'Mueblería Central Ltda.',
    email: 'contacto@mueblescentral.cl',
    phone: '987654321',
    address: 'Av. Providencia 1234, Depto 501',
    commune: 'Providencia'
  },
  {
    rut: '12.345.678-9',
    name: 'María González',
    email: 'maria.gonzalez@gmail.com',
    phone: '987654321',
    address: "Av. Libertador Bernardo O'Higgins 123, Depto 402",
    commune: 'Santiago Centro'
  },
  {
    rut: '9.876.543-2',
    name: 'Juan Pérez Silva',
    email: 'juan.perez@yahoo.cl',
    phone: '912345678',
    address: 'Los Leones 456, Casa B',
    commune: 'Providencia'
  }
];

export const INITIAL_DISPATCHES: Dispatch[] = [
  {
    id: 'ORD-8902',
    clientName: 'María González',
    clientPhone: '+56 9 8765 4321',
    address: "Av. Libertador Bernardo O'Higgins 123, Depto 402",
    commune: 'Santiago Centro',
    timeWindow: '09:00 - 13:00',
    status: 'En Ruta'
  },
  {
    id: 'ORD-8905',
    clientName: 'Juan Pérez Silva',
    clientPhone: '+56 9 1234 5678',
    address: 'Los Leones 456, Casa B',
    commune: 'Providencia',
    timeWindow: '14:00 - 18:00',
    status: 'Pendiente'
  },
  {
    id: 'ORD-8910',
    clientName: 'Constructora Eikon SpA',
    clientPhone: '+56 9 9988 7766',
    address: 'Av. Apoquindo 7890, Piso 5',
    commune: 'Las Condes',
    timeWindow: '09:00 - 11:00',
    status: 'Pendiente'
  },
  {
    id: 'ORD-8912',
    clientName: 'Ana Rojas',
    clientPhone: '+56 9 5555 4444',
    address: 'Vicuña Mackenna 200, Depto 15',
    commune: 'Ñuñoa',
    timeWindow: '15:00 - 19:00',
    status: 'Pendiente'
  }
];

export const INITIAL_USERS: UserRoleProfile[] = [
  {
    id: 'u1',
    name: 'Jorge Troncoso',
    email: 'jorge@mueblestroncoso.com',
    role: 'Administrador',
    status: 'Activo'
  },
  {
    id: 'u2',
    name: 'Claudio Martínez',
    email: 'claudio.m@mueblestroncoso.com',
    role: 'Bodeguero',
    status: 'Activo'
  },
  {
    id: 'u3',
    name: 'Andrea Valencia',
    email: 'andrea.v@mueblestroncoso.com',
    role: 'Vendedor',
    status: 'Activo'
  },
  {
    id: 'u4',
    name: 'Pedro Soto',
    email: 'pedro.soto@mueblestroncoso.com',
    role: 'Chofer',
    status: 'Activo'
  }
];
