/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Smartphone, MapPin, CheckCircle2, AlertCircle, Phone, 
  ChevronRight, ArrowLeft, PenTool, UploadCloud, Check, HelpCircle 
} from 'lucide-react';
import { Dispatch } from '../types';

interface DriverAppViewProps {
  dispatches: Dispatch[];
  onUpdateDeliveryStatus: (id: string, status: Dispatch['status'], report?: Dispatch['driverReport']) => void;
}

export default function DriverAppView({ dispatches, onUpdateDeliveryStatus }: DriverAppViewProps) {
  const [activeStop, setActiveStop] = useState<Dispatch | null>(null);
  const [signatureName, setSignatureName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [selectedPhoto, setSelectedPhoto] = useState<string>('');
  const [incidentType, setIncidentType] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  
  const [successToast, setSuccessToast] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  const handleStopClick = (stop: Dispatch) => {
    setActiveStop(stop);
    setSignatureName('');
    setNotes('');
    setSelectedPhoto('');
    setIncidentType('');
    setValidationError('');
  };

  const handleSimulatedPhotoUpload = () => {
    setIsUploading(true);
    // Latencia simulada Heurística 1
    setTimeout(() => {
      setSelectedPhoto('https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=200');
      setIsUploading(false);
    }, 1200);
  };

  const handleRegisterSuccess = () => {
    if (!activeStop) return;
    if (!signatureName.trim()) {
      setValidationError('Debe ingresar el nombre de quien recibe para verificar la entrega.');
      return;
    }
    if (!selectedPhoto) {
      setValidationError('Por favor suba o capture una fotografía de verificación de entrega.');
      return;
    }

    setValidationError('');
    setIsSubmitting(true);

    // Heurística 1
    setTimeout(() => {
      onUpdateDeliveryStatus(activeStop.id, 'Entregado', {
        signature: signatureName,
        photoSimulatorUrl: selectedPhoto,
        notes: notes || 'Entregado conforme en conserjería o domicilio.'
      });
      setSuccessToast(`¡Entrega ${activeStop.id} registrada con éxito!`);
      setActiveStop(null);
      setIsSubmitting(false);
      setTimeout(() => setSuccessToast(''), 3000);
    }, 1000);
  };

  const handleRegisterIncident = () => {
    if (!activeStop) return;
    if (!incidentType) {
      setValidationError('Debe seleccionar el tipo de incidencia detectada.');
      return;
    }
    if (!notes.trim()) {
      setValidationError('Por favor agregue una breve descripción técnica de la incidencia.');
      return;
    }

    setValidationError('');
    setIsSubmitting(true);

    setTimeout(() => {
      onUpdateDeliveryStatus(activeStop.id, 'Incidencia', {
        notes,
        incidentType
      });
      setSuccessToast(`¡Incidencia de la entrega ${activeStop.id} registrada!`);
      setActiveStop(null);
      setIsSubmitting(false);
      setTimeout(() => setSuccessToast(''), 3000);
    }, 1000);
  };

  return (
    <div className="p-6 flex-grow flex items-center justify-center bg-[#f4f4f1] font-sans relative">
      {/* Container simulating a mobile device centering frame */}
      <div className="w-full max-w-[390px] h-[812px] bg-white rounded-[40px] border-[10px] border-[#222] shadow-2xl relative flex flex-col overflow-hidden select-none">
        
        {/* Mobile Status Notch Bar */}
        <div className="h-6 w-full bg-black flex justify-between items-center px-6 text-white text-[10px] shrink-0 font-mono">
          <span>09:41 AM</span>
          <div className="h-3 w-16 bg-white/15 rounded-full relative">
            <div className="absolute left-1/2 -translate-x-1/2 top-1 w-8 h-1 bg-black rounded-full"></div>
          </div>
          <span>GDT Live</span>
        </div>

        {/* Mobile App Header */}
        <header className="bg-wood-brown text-white py-4 px-4 sticky top-0 z-10 flex justify-between items-center shrink-0">
          {activeStop ? (
            <button 
              onClick={() => setActiveStop(null)}
              className="text-white hover:bg-black/10 p-1 rounded-full cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : (
            <div className="w-5"></div>
          )}
          
          <h1 className="font-extrabold text-sm uppercase tracking-widest font-mono text-center">
            {activeStop ? 'Verificar Parada' : 'Ruta del Chofer'}
          </h1>
          
          <div className="w-5"></div>
        </header>

        {successToast && (
          <div className="absolute top-16 left-4 right-4 bg-green-700 text-white p-3 rounded-lg text-xs font-mono font-bold text-center z-20 shadow-lg animate-fadeIn flex items-center justify-center gap-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successToast}</span>
          </div>
        )}

        {/* Mobile Content Scroll Body */}
        <main className="flex-grow overflow-y-auto bg-[#fafafa] relative flex flex-col p-4">
          
          {/* STOP DETAIL VIEW */}
          {activeStop ? (
            <div className="flex flex-col gap-4 animate-fadeIn text-on-surface">
              {/* Delivery meta */}
              <div className="bg-surface border border-inventory-gray p-3.5 rounded-xl">
                <span className="text-[9px] font-mono font-bold bg-wood-brown/10 px-2 py-0.5 rounded text-wood-brown uppercase font-extrabold">{activeStop.id}</span>
                <h3 className="font-bold text-base text-wood-brown mt-1.5 leading-tight">{activeStop.clientName}</h3>
                <p className="text-xs text-on-surface-variant font-mono mt-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {activeStop.address}, {activeStop.commune}
                </p>
                <div className="border-t border-inventory-gray pt-2 mt-2 font-mono text-[10px] text-gray-500 flex justify-between">
                  <span>Horario de entrega:</span>
                  <span className="font-bold text-wood-brown">{activeStop.timeWindow}</span>
                </div>
              </div>

              {validationError && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-1.5 animate-pulse font-mono">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* ACTION: MARK DELIVERED OR PROBLEM */}
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider">Verificación de Firma</label>
                <div className="bg-white border-2 border-dashed border-inventory-gray rounded-xl p-4 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-wood-brown" />
                    <input 
                      type="text" 
                      placeholder="Nombre de quien recibe..."
                      value={signatureName}
                      onChange={(e) => setSignatureName(e.target.value)}
                      className="w-full text-xs bg-background border border-inventory-gray p-2 rounded outline-none focus:border-wood-brown font-semibold"
                    />
                  </div>
                  <span className="text-[9px] text-on-surface-variant italic font-semibold">Al ingresar el nombre, autoriza la firma electrónica de entrega.</span>
                </div>

                <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider">Evidencia Fotográfica *</label>
                {selectedPhoto ? (
                  <div className="relative rounded overflow-hidden h-32 border border-inventory-gray">
                    <img alt="Evidencia" src={selectedPhoto} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => setSelectedPhoto('')}
                      className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full text-[10px]"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={handleSimulatedPhotoUpload}
                    disabled={isUploading}
                    className="h-24 border-2 border-dashed border-inventory-gray hover:border-wood-brown text-on-surface-variant bg-white rounded-xl flex flex-col justify-center items-center gap-1.5 cursor-pointer text-xs"
                  >
                    <UploadCloud className="w-6 h-6 opacity-60 text-wood-brown" />
                    <span>{isUploading ? 'Subiendo Evidencia...' : 'Capturar Foto de Entrega'}</span>
                  </button>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider">Notas u Observaciones</label>
                  <textarea 
                    placeholder="Escriba comentarios para el taller sobre la recepción..."
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs p-2.5 bg-white border border-inventory-gray rounded-lg resize-none outline-none focus:border-wood-brown"
                  />
                </div>

                {/* Confirm Delivered Main CTA */}
                <button 
                  onClick={handleRegisterSuccess}
                  disabled={isSubmitting}
                  className="w-full bg-green-700 hover:bg-green-800 text-white font-bold py-3.5 rounded-xl flex justify-center items-center gap-1.5 text-xs cursor-pointer shadow-md select-none transition-all active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" /> Registrar Entrega Conforme
                </button>

                {/* Problem Incident Separator Block */}
                <div className="border-t border-inventory-gray/60 pt-3 mt-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider block mb-2">¿Ocurrió alguna Incidencia?</label>
                  <select 
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                    className="w-full bg-white border border-inventory-gray p-2 text-xs rounded outline-none mb-2"
                  >
                    <option value="">Seleccione tipo de incidencia</option>
                    <option value="Cliente no responde">Cliente no responde</option>
                    <option value="Dirección errónea">Dirección errónea / inaccesible</option>
                    <option value="Rechazado por cliente">Rechazado por cliente</option>
                  </select>
                  <button 
                    onClick={handleRegisterIncident}
                    disabled={isSubmitting}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-lg flex justify-center items-center gap-1.5 text-xs cursor-pointer transition-colors"
                  >
                    <AlertCircle className="w-4 h-4" /> Registrar Problema en Ruta
                  </button>
                </div>

              </div>
            </div>
          ) : (
            /* STOPS LIST VIEW */
            <div className="flex flex-col gap-3 animate-fadeIn text-on-surface">
              <div className="bg-wood-brown/5 rounded-xl border border-wood-brown/10 p-3 flex justify-between items-center bg-white">
                <span className="text-xs text-wood-brown font-mono font-bold uppercase">Entregas Hoy</span>
                <span className="text-xs font-mono font-bold text-wood-brown">{dispatches.filter(d => d.status === 'Pendiente' || d.status === 'En Ruta').length} pend.</span>
              </div>
              
              <div className="flex flex-col gap-2">
                {dispatches.map((disp, idx) => (
                  <div 
                    key={disp.id}
                    onClick={() => handleStopClick(disp)}
                    className="bg-white hover:bg-surface-variant border border-inventory-gray rounded-xl p-3.5 shadow-xs flex justify-between items-center cursor-pointer transition-all active:scale-98 relative hover:border-wood-brown"
                  >
                    <div className="flex gap-3 items-start min-w-0">
                      {/* Circle Stop Number indicator */}
                      <span className="w-6 h-6 rounded-full bg-[#442a22] text-white flex items-center justify-center text-[10px] font-bold font-mono shrink-0 pt-0.5">
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[9px] font-mono font-bold text-on-surface-variant bg-surface p-1 rounded border uppercase truncate">
                          {disp.id}
                        </span>
                        <h4 className="font-bold text-sm text-wood-brown mt-1.5 truncate leading-tight">{disp.clientName}</h4>
                        <p className="text-xs text-on-surface-variant font-semibold truncate mt-0.5">{disp.address}, {disp.commune}</p>
                        <p className="text-[10px] text-wood-brown font-mono font-bold mt-1 uppercase flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {disp.timeWindow}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 shrink-0 ml-2">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                        disp.status === 'Entregado' 
                          ? 'bg-green-50 text-green-700 border border-green-200' 
                          : disp.status === 'Incidencia' 
                            ? 'bg-red-50 text-red-600 border border-red-200' 
                            : disp.status === 'En Ruta' 
                              ? 'bg-blue-50 text-blue-700 border border-blue-200 animate-pulse' 
                              : 'bg-gray-100 text-gray-600 border'
                      }`}>
                        {disp.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-on-surface-variant" />
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

        </main>

        {/* Mobile Safe Home bar indicator */}
        <div className="h-4 w-full bg-black flex justify-center items-end pb-1 shrink-0">
          <div className="w-24 h-1 bg-white rounded-full"></div>
        </div>

      </div>
    </div>
  );
}
