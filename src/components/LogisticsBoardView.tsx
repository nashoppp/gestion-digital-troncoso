/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, Truck, Map, CheckCircle2, 
  AlertCircle, ChevronRight, User, Plus, RefreshCw, Clock 
} from 'lucide-react';
import { Dispatch } from '../types';

interface LogisticsBoardViewProps {
  dispatches: Dispatch[];
  onAssignDriver: (dispatchId: string, driverName: string) => void;
  onUpdateDeliveryStatus: (dispatchId: string, status: Dispatch['status']) => void;
}

export default function LogisticsBoardView({ dispatches, onAssignDriver, onUpdateDeliveryStatus }: LogisticsBoardViewProps) {
  const [selectedRouteDate, setSelectedRouteDate] = useState<string>('2024-06-04');
  const [activeDispatchId, setActiveDispatchId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filtered by selected fake route date (simulating planning)
  const [dispatchesState, setDispatchesState] = useState<Dispatch[]>(dispatches);

  const handleRefreshBoard = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleAssignDriverLocal = (id: string, name: string) => {
    onAssignDriver(id, name);
    alert(`Se ha asignado de forma exitosa al transportista ${name} a la orden ${id}.`);
    setActiveDispatchId(null);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6 animate-fadeIn font-sans">
      
      {/* Title & metrics */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-inventory-gray pb-4">
        <div>
          <h1 className="font-extrabold text-3xl tracking-tight text-wood-brown flex items-center gap-2">
            <Truck className="w-8 h-8" /> Programación de Despachos y Logística
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">
            GDT-HU-09: Panel de ruteo, asignación de choferes a despachos y calendario de entregas de muebles.
          </p>
        </div>

        <button 
          onClick={handleRefreshBoard}
          className="bg-white border border-inventory-gray hover:bg-surface-variant text-on-surface-variant font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refrescar Panel
        </button>
      </div>

      {/* TOP SUMMARY METRICS (Image 12 layout) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-surface border border-inventory-gray p-4 rounded-xl shadow-xs flex items-center gap-4">
          <div className="bg-wood-brown/10 p-3 rounded-full text-wood-brown">
            <Truck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Rutas Hoy</span>
            <span className="block font-extrabold text-2xl text-wood-brown mt-0.5">{dispatches.length} Pedidos</span>
          </div>
        </div>

        <div className="bg-surface border border-inventory-gray p-4 rounded-xl shadow-xs flex items-center gap-4">
          <div className="bg-blue-100 p-3 rounded-full text-blue-700 animate-pulse">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">En Ruta</span>
            <span className="block font-extrabold text-2xl text-blue-700 mt-0.5">
              {dispatches.filter(d => d.status === 'En Ruta').length} Activos
            </span>
          </div>
        </div>

        <div className="bg-surface border border-inventory-gray p-4 rounded-xl shadow-xs flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-full text-green-700">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Entregados</span>
            <span className="block font-extrabold text-2xl text-green-700 mt-0.5">
              {dispatches.filter(d => d.status === 'Entregado').length} Conformes
            </span>
          </div>
        </div>

        <div className="bg-surface border border-inventory-gray p-4 rounded-xl shadow-xs flex items-center gap-4">
          <div className="bg-red-100 p-3 rounded-full text-red-700">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Incidencias</span>
            <span className="block font-extrabold text-2xl text-red-700 mt-0.5">
              {dispatches.filter(d => d.status === 'Incidencia').length} Reportes
            </span>
          </div>
        </div>
      </div>

      {/* Main bento split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Routing Table list */}
        <section className="lg:col-span-8 bg-surface border border-inventory-gray rounded-xl overflow-hidden shadow-xs flex flex-col gap-4 p-5 bg-white">
          <h3 className="font-bold text-base text-wood-brown pb-2 border-b border-inventory-gray flex items-center gap-2">
            <span>Listado de Despachos Programados</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#442a22] text-white font-mono uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-3 font-bold">Orden ID</th>
                  <th className="p-3 font-bold">Destinatario / Comuna</th>
                  <th className="p-3 font-bold">Dirección de Despacho</th>
                  <th className="p-3 font-bold">Horario/Ruta</th>
                  <th className="p-3 font-bold w-36">Asignar Chofer</th>
                  <th className="p-3 font-bold text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-inventory-gray text-on-surface font-sans">
                {dispatches.map(disp => (
                  <tr key={disp.id} className="hover:bg-surface-variant/20 transition-colors">
                    <td className="p-3 font-mono font-bold text-on-surface-variant">{disp.id}</td>
                    <td className="p-3">
                      <div className="font-bold text-wood-brown">{disp.clientName}</div>
                      <div className="text-[10px] font-mono font-bold text-on-surface-variant uppercase mt-0.5">{disp.commune}</div>
                    </td>
                    <td className="p-3 font-medium text-on-surface-variant leading-tight">{disp.address}</td>
                    <td className="p-3 font-mono font-bold text-wood-brown">{disp.timeWindow}</td>
                    
                    {/* Chofer assignation triggers */}
                    <td className="p-3 relative">
                      <select 
                        onChange={(e) => handleAssignDriverLocal(disp.id, e.target.value)}
                        className="p-1 px-2 border border-inventory-gray bg-background text-[11px] font-semibold text-on-surface rounded focus:outline-none focus:ring-1 focus:ring-wood-brown cursor-pointer"
                        defaultValue=""
                      >
                        <option value="" disabled>Seleccione Chofer</option>
                        <option value="Pedro Soto">Pedro Soto (GDT-CH-01)</option>
                        <option value="Claudio Martínez">Claudio Martínez (GDT-CH-02)</option>
                        <option value="Carlos Rojas">Carlos Rojas (GDT-CH-03)</option>
                      </select>
                    </td>

                    <td className="p-3 text-right">
                      <span className={`inline-block text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                        disp.status === 'Entregado' 
                          ? 'bg-green-100 text-green-700 border border-green-200' 
                          : disp.status === 'Incidencia' 
                            ? 'bg-red-50 text-red-600 border border-red-200' 
                            : disp.status === 'En Ruta' 
                              ? 'bg-blue-100 text-blue-700 border border-blue-200 animate-pulse' 
                              : 'bg-gray-100 text-gray-500 border'
                      }`}>
                        {disp.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right column: Calendar Planner & Live Map coordinates (Image 12 layout) */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          
          {/* DIGITAL CALENDAR BOX (Image 12 right area) */}
          <section className="bg-surface border border-inventory-gray rounded-xl p-5 shadow-xs">
            <h3 className="font-bold text-sm uppercase font-mono tracking-wider text-wood-brown border-b border-inventory-gray pb-2 mb-4 flex items-center gap-1.5">
              <CalendarIcon className="w-4 h-4 text-wood-brown" />
              <span>Programar Fecha de Ruta</span>
            </h3>

            {/* Custom interactive calendar simulator widgets */}
            <div className="flex flex-col gap-3">
              <input 
                type="date" 
                value={selectedRouteDate}
                onChange={(e) => {
                  setSelectedRouteDate(e.target.value);
                  alert(`Planificador cargado para la jornada del: ${e.target.value}`);
                }}
                className="w-full bg-background border border-inventory-gray rounded p-2 text-xs font-mono font-bold text-wood-brown outline-none uppercase cursor-pointer" 
              />

              <div className="grid grid-cols-7 gap-1 font-mono text-center text-[10px] pt-1">
                <span className="text-gray-400 font-bold">L</span>
                <span className="text-gray-400 font-bold">M</span>
                <span className="text-gray-400 font-bold">M</span>
                <span className="text-gray-400 font-bold">J</span>
                <span className="text-gray-400 font-bold">V</span>
                <span className="text-[#c19a83] font-bold">S</span>
                <span className="text-[#c19a83] font-bold">D</span>
                
                {[27, 28, 29, 30, 31, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].map((day, idx) => {
                  const isCurrent = day === 4; // June 4th
                  const isMonthBefore = idx < 5; // May
                  return (
                    <button 
                      key={idx}
                      onClick={() => alert(`Cargando despachos asignados para el día ${day} de Junio...`)}
                      className={`p-1.5 rounded transition-all cursor-pointer font-bold ${
                        isCurrent 
                          ? 'bg-[#442a22] text-white' 
                          : isMonthBefore 
                            ? 'text-gray-300' 
                            : 'text-on-surface hover:bg-surface-variant'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SANTIAGO LIVE MAP MONITORING BOX */}
          <section className="bg-[#442a22] text-white p-5 rounded-xl shadow-md flex flex-col gap-3">
            <h3 className="font-bold text-sm tracking-widest font-mono text-[#ffdbd0] uppercase border-b border-[#5d4037] pb-2 flex items-center gap-1.5">
              <Map className="w-4 h-4 text-[#ffdbd0]" />
              <span>Estado Coordenadas GPS</span>
            </h3>

            <div className="flex flex-col gap-2 font-mono text-[10px]">
              <div className="flex justify-between border-b border-[#5d4037] pb-1.5 text-on-surface-variant">
                <span className="text-gray-300">Unidad 1: Pedro Soto</span>
                <span className="text-[#ffdea8] font-bold">GPS: -33.4372, -70.6506</span>
              </div>
              <div className="flex justify-between border-b border-[#5d4037] pb-1.5">
                <span className="text-gray-300">Unidad 2: Claudio M.</span>
                <span className="text-gray-400 font-bold">INACTIVO / EN TALLER</span>
              </div>
            </div>

            <p className="text-[10px] text-[#ffdbd0] italic leading-tight mt-1">
              *Las rutas están optimizadas mediante algoritmo de cercanía para mitigar el tráfico en Santiago Centro, Providencia y Las Condes de forma dinámica.
            </p>
          </section>

        </aside>

      </div>

    </div>
  );
}
