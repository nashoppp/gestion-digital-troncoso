/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Loader, Home, Ship, Check, Calendar, Phone, MapPin, Navigation, Clock, AlertCircle, Truck, ArrowLeft } from 'lucide-react';

interface ClientTrackerViewProps {
  orderIdParam?: string;
  onBackToHome?: () => void;
}

export default function ClientTrackerView({ orderIdParam = '', onBackToHome }: ClientTrackerViewProps) {
  const [orderQuery, setOrderQuery] = useState<string>(orderIdParam || 'TR-9842');
  const [typedOrderQuery, setTypedOrderQuery] = useState<string>(orderIdParam || 'TR-9842');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [errorSearch, setErrorSearch] = useState<string>('');
  const [foundOrder, setFoundOrder] = useState<boolean>(true);

  // Mocked tracked order databases
  const trackingDb: Record<string, {
    id: string;
    item: string;
    status: 'En Fabricación' | 'En Ruta' | 'Entregado';
    eta: string;
    step: 1 | 2 | 3;
    driverName: string;
    driverPhone: string;
    notes: string;
    coords: { x: string; y: string };
  }> = {
    'TR-9842': {
      id: 'TR-9842',
      item: 'Mesa de Comedor Nogal',
      status: 'En Ruta',
      eta: '15 - 20 min',
      step: 2,
      driverName: 'Pedro Soto',
      driverPhone: '+56 9 8412 9023',
      notes: 'Su pedido está en camino, asegurado con cobertores de lana para evitar golpes tácticos.',
      coords: { x: '52%', y: '48%' }
    },
    'TRON-2024-9876': {
      id: 'TRON-2024-9876',
      item: 'Sillón Ejecutivo Nogal',
      status: 'En Ruta',
      eta: '10 - 15 min',
      step: 2,
      driverName: 'Pedro Soto',
      driverPhone: '+56 9 8412 9023',
      notes: 'Despacho urgente. Pedido verificado en sucursal central.',
      coords: { x: '35%', y: '62%' }
    },
    'TR-004': {
      id: 'TR-004',
      item: 'Estante Modular 4R',
      status: 'En Fabricación',
      eta: 'A programar',
      step: 1,
      driverName: 'Asignación pendiente',
      driverPhone: '',
      notes: 'Su estante está en la fase final de lijado manual y barnizado ecológico.',
      coords: { x: '10%', y: '80%' }
    }
  };

  const handleSearchCommit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedOrderQuery.trim()) {
      setErrorSearch('Por favor ingrese un código de seguimiento.');
      return;
    }
    
    setIsSearching(true);
    setErrorSearch('');

    // Visibilidad del estado del sistema (Heurística 1) - Simulated async call
    setTimeout(() => {
      const code = typedOrderQuery.toUpperCase().trim();
      const match = trackingDb[code] || trackingDb[`TR-${code}`] || trackingDb[`TRON-2024-${code}`];
      
      if (match) {
        setOrderQuery(match.id);
        setFoundOrder(true);
        setErrorSearch('');
      } else {
        setFoundOrder(false);
        setErrorSearch('Código de seguimiento incorrecto. Intente con TR-9842, TRON-2024-9876, o TR-004.');
      }
      setIsSearching(false);
    }, 1200);
  };

  const activeData = trackingDb[orderQuery];

  return (
    <div className="flex-grow min-h-screen text-on-surface bg-background flex flex-col font-sans relative overflow-hidden">
      
      {/* MAP BACKGROUND: Minimalist digital map simulation styled perfectly to match the image */}
      <div className="absolute inset-0 z-0">
        <div className="w-full h-full bg-[#eeeeeb] opacity-90 relative" style={{ backgroundImage: `radial-gradient(#827470 1.5px, transparent 1.5px)`, backgroundSize: '32px 32px' }}>
          {/* Simulated highway grid lines */}
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <line x1="0" y1="15%" x2="100%" y2="55%" stroke="#dfdfdc" strokeWidth="18" />
            <line x1="0" y1="15%" x2="100%" y2="55%" stroke="#ffffff" strokeWidth="10" />
            
            <line x1="25%" y1="0" x2="65%" y2="100%" stroke="#dfdfdc" strokeWidth="16" />
            <line x1="25%" y1="0" x2="65%" y2="100%" stroke="#ffffff" strokeWidth="8" />

            <line x1="10%" y1="80%" x2="100%" y2="20%" stroke="#dfdfdc" strokeWidth="12" />
            <line x1="10%" y1="80%" x2="100%" y2="20%" stroke="#ffffff" strokeWidth="6" />

            {/* ROUTE LINED PATH REMOVED */}
          </svg>

          {/* HOME SYMBOL (Destination) */}
          <div className="absolute z-10 flex flex-col items-center" style={{ left: '60%', top: '40%' }}>
            <div className="bg-wood-brown text-white p-2 rounded-full shadow-lg border-2 border-white animate-bounce">
              <Home className="w-5 h-5" />
            </div>
            <span className="bg-white/90 text-[10px] uppercase tracking-wider px-2 py-0.5 mt-1 rounded shadow-xs text-wood-brown font-bold border border-inventory-gray">Destino</span>
          </div>

          {/* DRIVER CAR ANIMATED (Pedro Soto Truck) */}
          <div className="absolute z-10 flex flex-col items-center" style={{ left: activeData?.coords.x || '45%', top: activeData?.coords.y || '50%' }}>
            <div className="bg-white text-wood-brown p-2.5 rounded-full shadow-lg border-2 border-wood-brown animate-pulse">
              <Navigation className="w-5 h-5 transform rotate-45" />
            </div>
            <span className="bg-wood-brown text-[#ffdbd0] text-[9px] px-2 py-0.5 rounded shadow-md font-mono mt-1">GDT CH-01</span>
          </div>
        </div>
      </div>

      {/* Floating Logo top left */}
      <div className="absolute top-6 left-6 z-10">
        <div className="bg-white/90 backdrop-blur-md px-4 py-2.5 rounded-xl border border-inventory-gray shadow-md flex items-center gap-2">
          <Truck className="w-5 h-5 text-wood-brown" />
          <span className="font-bold text-sm text-wood-brown">Gestión Digital Troncoso</span>
        </div>
      </div>

      {/* Floating Tracking Panel */}
      <div className="absolute bottom-6 left-6 right-6 md:bottom-auto md:top-6 md:right-6 md:left-auto md:w-[420px] z-10 bg-white rounded-2xl border border-inventory-gray shadow-2xl p-6 flex flex-col gap-6 animate-scaleIn">
        
        {/* TRACK SEARCH INPUT TRIGGER */}
        <div className="border-b border-inventory-gray pb-4">
          <h2 className="font-bold text-wood-brown text-sm uppercase tracking-widest font-mono mb-2">Ingresar Código de Seguimiento</h2>
          <form onSubmit={handleSearchCommit} className="flex gap-2">
            <div className="relative flex-grow">
              <input 
                type="text"
                placeholder="Ej: TR-9842, TRON-2024-9876"
                value={typedOrderQuery}
                onChange={(e) => setTypedOrderQuery(e.target.value)}
                className="w-full pl-3 pr-8 py-2.5 text-xs bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown uppercase font-mono tracking-wider font-bold"
              />
              {typedOrderQuery && (
                <button 
                  type="button" 
                  onClick={() => setTypedOrderQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-on-surface text-xs"
                >
                  ✕
                </button>
              )}
            </div>
            <button 
              type="submit" 
              disabled={isSearching}
              className="bg-wood-brown hover:bg-primary text-white px-4 rounded-lg font-bold text-xs flex justify-center items-center gap-1 cursor-pointer select-none"
            >
              {isSearching ? <Loader className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Consultar</span>
            </button>
          </form>
          {errorSearch && (
            <p className="text-red-700 text-xs font-medium mt-2 flex items-center gap-1 animate-pulse">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errorSearch}
            </p>
          )}
        </div>

        {/* TRACK PANEL DETAIL (IF ACTIVE AND FOUND) */}
        {foundOrder && activeData ? (
          <div className="flex flex-col gap-4 animate-fadeIn">
            {/* Header order code */}
            <div className="flex justify-between items-start">
              <div>
                <h1 className="font-extrabold text-2xl tracking-tight text-wood-brown">Pedido #{activeData.id}</h1>
                <p className="text-xs font-mono font-bold text-on-surface-variant uppercase mt-1">{activeData.item}</p>
              </div>
              <div className="bg-green-50 border border-green-200 px-3 py-1.5 rounded-full flex items-center gap-1.5 shrink-0 text-green-700">
                <Clock className="w-3.5 h-3.5 animate-spin-slow" />
                <span className="font-mono text-xs font-extrabold uppercase">{activeData.status}</span>
              </div>
            </div>

            {/* Simulated delay duration ETA container */}
            <div className="flex items-center gap-4 bg-[#f4f4f1] p-4 rounded-xl border border-inventory-gray">
              <div className="w-12 h-12 rounded-full bg-wood-brown shrink-0 flex items-center justify-center text-white shadow-inner">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-on-surface-variant font-mono">TIEMPO ESTIMADO DE ARRIBO</p>
                <p className="font-extrabold text-2xl text-on-surface mt-0.5">{activeData.eta}</p>
              </div>
            </div>

            {/* Tracking stepper */}
            <div className="relative pt-2 pb-2">
              <div className="absolute top-[1.125rem] left-5 right-5 h-[2px] bg-inventory-gray z-0"></div>
              <div 
                className="absolute top-[1.125rem] left-5 h-[2px] bg-wood-brown z-0 transition-all duration-1000"
                style={{ width: activeData.step === 1 ? '0%' : activeData.step === 2 ? '50%' : '100%' }}
              ></div>
              <div className="flex justify-between relative z-10">
                
                {/* Step 1 */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-4 ${
                    activeData.step >= 1 ? 'bg-wood-brown text-white border-white' : 'bg-white text-on-surface-variant border-inventory-gray'
                  }`}>
                    {activeData.step > 1 ? <Check className="w-4 h-4" /> : '1'}
                  </div>
                  <span className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">Taller</span>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-4 ${
                    activeData.step > 2 ? 'bg-wood-brown text-white border-white' : activeData.step === 2 ? 'bg-white text-wood-brown border-wood-brown animate-pulse' : 'bg-white text-on-surface-variant border-inventory-gray'
                  }`}>
                    {activeData.step > 2 ? <Check className="w-4 h-4" /> : '2'}
                  </div>
                  <span className="font-mono text-[10px] font-bold text-wood-brown uppercase font-extrabold">En Ruta</span>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-4 ${
                    activeData.step === 3 ? 'bg-wood-brown text-white border-white' : 'bg-white text-on-surface-variant border-inventory-gray'
                  }`}>
                     3
                  </div>
                  <span className="font-mono text-[10px] font-bold text-on-surface-variant uppercase">Entrega</span>
                </div>

              </div>
            </div>

            {/* Pilot / Driver Note card */}
            <div className="bg-[#f4f4f1] p-3 rounded-lg border-l-4 border-wood-brown text-xs text-on-surface leading-normal">
              <strong>Mensaje del Transportista ({activeData.driverName}):</strong> {activeData.notes}
            </div>

            {/* Contact Action */}
            {activeData.driverPhone && (
              <button 
                onClick={() => alert(`Conectando llamada con transportista: ${activeData.driverName} (${activeData.driverPhone})`)}
                className="w-full py-3.5 bg-surface-container hover:bg-surface-variant text-wood-brown border border-inventory-gray hover:border-wood-brown rounded-lg font-bold text-xs flex justify-center items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                <Phone className="w-4 h-4" />
                Contactar Transportista ({activeData.driverName})
              </button>
            )}
          </div>
        ) : (
          <div className="text-center py-10 flex flex-col items-center gap-2 text-on-surface-variant">
            <Search className="w-12 h-12 opacity-30 text-wood-brown" />
            <p className="font-medium">Consulte el estado ingresando el código de seguimiento de su boleta.</p>
          </div>
        )}

        {/* Back control */}
        {onBackToHome && (
          <button 
            type="button" 
            onClick={onBackToHome}
            className="text-xs text-wood-brown font-mono font-bold flex items-center justify-center gap-1 hover:underline cursor-pointer border-t border-inventory-gray pt-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver a la Tienda Principal
          </button>
        )}

      </div>
    </div>
  );
}
