/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Monitor, Tag, Box, DollarSign, AlertCircle, ShoppingBag, CheckCircle2, RefreshCw } from 'lucide-react';
import { FurnitureItem } from '../types';

interface DeskStockViewProps {
  products: FurnitureItem[];
  onStartQuotation: (product: FurnitureItem) => void;
}

export default function DeskStockView({ products, onStartQuotation }: DeskStockViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // Categories
  const categories = ['Todas', 'Sillas y Sillones', 'Mesas de Comedor', 'Camas', 'Almacenamiento'];

  // Currency format
  const fmtCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(val);
  };

  const handleRefresh = () => {
    setIsUpdating(true);
    // Simulo de actualización rápida con Heurística 1
    setTimeout(() => {
      setIsUpdating(false);
    }, 500);
  };

  const filtered = products
    .filter(p => selectedCategory === 'Todas' || p.category === selectedCategory)
    .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6 animate-fadeIn font-sans">
      {/* POS Title Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-inventory-gray pb-4">
        <div>
          <h1 className="font-extrabold text-3xl tracking-tight text-wood-brown flex items-center gap-2">
            <Monitor className="w-8 h-8" /> Consulta de Stock en Mesón
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">
            GDT-HU-03: Terminal de atención al cliente rápido para vendedores en tienda física.
          </p>
        </div>

        <button 
          onClick={handleRefresh}
          className="bg-white border border-inventory-gray hover:bg-surface-variant text-on-surface-variant font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isUpdating ? 'animate-spin' : ''}`} />
          Refrescar Stock
        </button>
      </div>

      {/* High Density POS Search Grid */}
      <div className="bg-surface border border-inventory-gray p-5 rounded-xl grid grid-cols-1 md:grid-cols-4 gap-4 shadow-xs">
        <div className="md:col-span-3 relative">
          <Search className="w-4 h-4 text-on-surface-variant absolute left-4 top-1/2 transform -translate-y-1/2" />
          <input 
            type="text"
            placeholder="Ingrese nombre del producto o escanee SKU con código de barras en mesón..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background border border-inventory-gray rounded-lg pl-10 pr-4 py-3 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-wood-brown font-semibold"
          />
        </div>

        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-background border border-inventory-gray rounded-lg p-3 text-sm focus:outline-none focus:ring-1 focus:ring-wood-brown cursor-pointer font-medium"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat === 'Todas' ? 'Todas las Categorías' : cat}</option>
          ))}
        </select>
      </div>

      {/* POS High Density Cards list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-1 md:col-span-2 lg:col-span-3 text-center py-16 bg-white border border-rose-100 rounded-xl flex flex-col items-center justify-center gap-3 p-6 shadow-sm">
            <AlertCircle className="w-12 h-12 text-rose-600 animate-bounce" />
            <h3 className="font-extrabold text-lg text-rose-800">Producto inexistente</h3>
            <p className="text-sm text-stone-600 max-w-md">
              No se encontró ningún artículo que coincida con el criterio de búsqueda o código SKU ingresado. Verifique la ortografía o intente de nuevo.
            </p>
          </div>
        ) : (
          filtered.map(prod => {
            const isLow = prod.stock <= prod.minStock;
            const isOut = prod.stock === 0;

            return (
              <div 
                key={prod.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 transition-all hover:shadow-md bg-white ${
                  isOut 
                    ? 'border-red-300 shadow-[inset_4px_0_0_#dc2626]' 
                    : isLow 
                      ? 'border-orange-300 shadow-[inset_4px_0_0_#f97316]' 
                      : 'border-inventory-gray shadow-[inset_4px_0_0_#5d4037]'
                }`}
              >
                
                {/* Product POS top */}
                <div className="flex gap-4 items-start">
                  <div className="w-16 h-16 rounded overflow-hidden bg-gray-50 border border-inventory-gray shrink-0">
                    <img alt={prod.name} src={prod.image} className="w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider bg-surface p-1 rounded border">
                      {prod.sku}
                    </span>
                    <h3 className="font-bold text-base text-wood-brown mt-1.5 truncate leading-tight">{prod.name}</h3>
                    <p className="text-xs text-on-surface-variant font-medium mt-0.5">{prod.category}</p>
                  </div>
                </div>

                {/* High precision stock status info */}
                <div className="flex justify-between items-center border-t border-inventory-gray/60 pt-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-mono text-on-surface-variant uppercase">Precio de Venta</span>
                    <span className="font-extrabold text-lg text-wood-brown">{fmtCLP(prod.price)}</span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-mono text-on-surface-variant uppercase block mb-1">Stock Disponible</span>
                    {isOut ? (
                      <span className="inline-flex items-center gap-1 text-red-700 bg-red-50 px-2.5 py-1 rounded font-bold text-xs font-mono uppercase">
                        <AlertCircle className="w-3.5 h-3.5" /> Sin stock
                      </span>
                    ) : isLow ? (
                      <span className="inline-flex items-center gap-1 text-orange-700 bg-orange-50 px-2.5 py-1 rounded font-bold text-xs font-mono uppercase">
                        <AlertCircle className="w-3.5 h-3.5" /> Stock Crítico ({prod.stock})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-green-700 bg-green-50 px-2.5 py-1 rounded font-bold text-xs font-mono uppercase">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Disponible: {prod.stock}
                      </span>
                    )}
                  </div>
                </div>

                {/* Desk actions */}
                <div className="grid grid-cols-2 gap-2 border-t border-inventory-gray/60 pt-3 mt-1 text-xs">
                  <div className="flex flex-col justify-center">
                    <span className="text-[10px] font-mono text-on-surface-variant uppercase">Ubicación Bodega</span>
                    <span className="font-bold font-mono text-wood-brown">{prod.location}</span>
                  </div>
                  
                  <button 
                    disabled={isOut}
                    onClick={() => onStartQuotation(prod)}
                    className="bg-wood-brown hover:bg-primary disabled:bg-inventory-gray/80 text-white disabled:text-on-surface-variant/70 font-bold px-3 py-2 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 disabled:active:scale-100 uppercase"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Cotizar Ítem
                  </button>
                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
