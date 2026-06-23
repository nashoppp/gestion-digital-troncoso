/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  FileText, Search, UserPlus, Trash2, Plus, Minus, Settings, 
  HelpCircle, Sparkles, CheckCircle2, Save, Printer, FileDown, 
  Clock, Check, Loader 
} from 'lucide-react';
import { FurnitureItem, Client } from '../types';
import { INITIAL_CLIENTS } from '../data';

interface QuoterViewProps {
  products: FurnitureItem[];
  preselectedProduct?: FurnitureItem | null;
  onClearPreselected?: () => void;
}

export default function QuoterView({ products, preselectedProduct, onClearPreselected }: QuoterViewProps) {
  // Quote items state
  const [selectedClient, setSelectedClient] = useState<Client | null>(INITIAL_CLIENTS[0]);
  const [quotationItems, setQuotationItems] = useState<{ product: FurnitureItem; qty: number }[]>(
    preselectedProduct 
      ? [{ product: preselectedProduct, qty: 1 }]
      : [
          { product: products[0], qty: 2 },
          { product: products[4], qty: 1 }
        ]
  );

  // Configuration options
  const [validityDays, setValidityDays] = useState<number>(15);
  const [applyIva, setApplyIva] = useState<boolean>(true);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  // Search clients & products
  const [clientSearchQuery, setClientSearchQuery] = useState<string>('');
  const [productSearchQuery, setProductSearchQuery] = useState<string>('');
  
  // Modals for creation
  const [isClientModalOpen, setIsClientModalOpen] = useState<boolean>(false);
  const [newClient, setNewClient] = useState({
    rut: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    commune: ''
  });
  const [clientError, setClientError] = useState<string>('');

  // Generated quote display
  const [isPdfGenerating, setIsPdfGenerating] = useState<boolean>(false);
  const [generationSuccess, setGenerationSuccess] = useState<boolean>(false);

  // Format currency
  const fmtCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(val);
  };

  const getSubtotalNeto = () => {
    return quotationItems.reduce((sum, item) => sum + (item.product.price * item.qty), 0);
  };

  const getDiscountAmount = () => {
    return (getSubtotalNeto() * discountPercent) / 100;
  };

  const getIvaAmount = () => {
    if (!applyIva) return 0;
    return (getSubtotalNeto() - getDiscountAmount()) * 0.19;
  };

  const getTotal = () => {
    return getSubtotalNeto() - getDiscountAmount() + getIvaAmount();
  };

  const updateLineQty = (index: number, delta: number) => {
    const nextList = [...quotationItems];
    const target = nextList[index];
    const nextQty = target.qty + delta;
    if (nextQty <= 0) {
      nextList.splice(index, 1);
    } else {
      target.qty = nextQty;
    }
    setQuotationItems(nextList);
  };

  const handleAddProductToQuote = (prod: FurnitureItem) => {
    const existingIndex = quotationItems.findIndex(it => it.product.id === prod.id);
    if (existingIndex > -1) {
      const nextList = [...quotationItems];
      nextList[existingIndex].qty += 1;
      setQuotationItems(nextList);
    } else {
      setQuotationItems([...quotationItems, { product: prod, qty: 1 }]);
    }
    setProductSearchQuery('');
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name.trim() || !newClient.rut.trim() || !newClient.email.trim()) {
      setClientError('RUT, Nombre y Correo son obligatorios.');
      return;
    }
    setSelectedClient({ ...newClient });
    setIsClientModalOpen(false);
    setNewClient({ rut: '', name: '', email: '', phone: '', address: '', commune: '' });
    setClientError('');
  };

  const handleGeneratePdf = () => {
    setIsPdfGenerating(true);
    setGenerationSuccess(false);

    // Visibilidad del estado de sistema (Heurística 1) - Simulated delay
    setTimeout(() => {
      setIsPdfGenerating(false);
      setGenerationSuccess(true);
      // Auto-hide alert after some seconds
      setTimeout(() => setGenerationSuccess(false), 5000);
    }, 1500);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6 animate-fadeIn font-sans relative">
      
      {/* Page Header */}
      <div className="mb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-extrabold text-3xl tracking-tight text-wood-brown flex items-center gap-2">
            <FileText className="w-8 h-8" /> Cotizador Digital
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">
            GDT-HU-06: Generación rápida de cotizaciones autorizadas de carpintería y presupuestos formales.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-surface border border-inventory-gray px-4 py-2.5 rounded-lg shadow-xs shrink-0 select-none">
          <span className="text-xs font-mono font-bold text-on-surface-variant uppercase">Cotización Nº:</span>
          <span className="font-mono text-sm text-wood-brown font-extrabold">COT-2024-089</span>
        </div>
      </div>

      {preselectedProduct && (
        <div className="p-3 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-lg text-xs flex justify-between items-center font-mono">
          <span>Agregando ítem preseleccionado del mesón de consulta: <strong>{preselectedProduct.name}</strong></span>
          <button onClick={onClearPreselected} className="underline hover:no-underline font-bold">Quitar Filtro</button>
        </div>
      )}

      {generationSuccess && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl text-sm flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-green-700" />
          <span>¡Cotización **COT-2024-089** generada con éxito en formato PDF! Comprobante enviado de forma automatizada al correo del cliente.</span>
        </div>
      )}

      {/* Bento Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left main area */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* CLIENT DATA SELECTOR (Image 8 style) */}
          <section className="bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-4 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-wood-brown"></div>
            <h3 className="font-bold text-sm uppercase font-mono tracking-wider text-wood-brown flex items-center gap-1">
              <span>Datos del Cliente</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-mono font-bold text-on-surface-variant uppercase">Buscar Cliente</label>
                <div className="relative">
                  <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input 
                    type="text" 
                    placeholder="RUT o Nombre (ej: Central, Pérez)..."
                    value={clientSearchQuery}
                    onChange={(e) => setClientSearchQuery(e.target.value)}
                    className="w-full bg-background border border-inventory-gray rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-wood-brown"
                  />
                  {clientSearchQuery && (
                    <div className="absolute top-full left-0 right-0 bg-white border border-inventory-gray mt-1 rounded-lg shadow-lg z-30 max-h-40 overflow-y-auto">
                      {INITIAL_CLIENTS
                        .filter(cl => cl.name.toLowerCase().includes(clientSearchQuery.toLowerCase()) || cl.rut.toLowerCase().includes(clientSearchQuery.toLowerCase()))
                        .map(cl => (
                          <div 
                            key={cl.rut} 
                            onClick={() => { setSelectedClient(cl); setClientSearchQuery(''); }}
                            className="p-2.5 hover:bg-surface-variant cursor-pointer text-xs flex justify-between font-mono"
                          >
                            <span>{cl.name}</span>
                            <span className="text-on-surface-variant text-[10px]">{cl.rut}</span>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-end">
                <button 
                  onClick={() => setIsClientModalOpen(true)}
                  className="w-full bg-background hover:bg-surface-variant text-wood-brown border border-inventory-gray hover:border-wood-brown font-bold text-xs py-2 px-4 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer select-none transition-all shadow-xs"
                >
                  <UserPlus className="w-4 h-4" /> Crear Nuevo Cliente
                </button>
              </div>
            </div>

            {/* Selected active client card details bar */}
            {selectedClient && (
              <div className="bg-background border border-inventory-gray rounded-lg p-4 flex justify-between items-center animate-fadeIn">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-wood-brown/10 rounded-full shrink-0 flex items-center justify-center text-wood-brown font-mono font-bold">
                    {selectedClient.name.split(' ').map(n=>n[0]).join('').substring(0,2)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-wood-brown">{selectedClient.name}</h4>
                    <p className="text-xs text-on-surface-variant font-mono mt-0.5">RUT: {selectedClient.rut} | Tel: {selectedClient.phone} | {selectedClient.email}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedClient(null)}
                  className="text-on-surface-variant hover:text-red-600 p-2 cursor-pointer rounded-full hover:bg-red-50"
                  aria-label="Remover cliente seleccionado"
                >
                  ✕
                </button>
              </div>
            )}
          </section>

          {/* QUOTE PRODUCTS TABLE (Image 8 style) */}
          <section className="bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-4">
            <div className="flex justify-between items-center border-b border-inventory-gray pb-2">
              <h3 className="font-bold text-sm uppercase font-mono tracking-wider text-wood-brown flex items-center gap-1">
                <span>Productos Cotizados</span>
              </h3>
              
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Agregar producto del taller..."
                  value={productSearchQuery}
                  onChange={(e) => setProductSearchQuery(e.target.value)}
                  className="bg-background border border-inventory-gray rounded-lg pl-3 pr-8 py-1.5 text-xs focus:ring-1 focus:ring-wood-brown w-56 font-sans"
                />
                <Search className="w-3.5 h-3.5 text-on-surface-variant absolute right-2.5 top-1/2 -translate-y-1/2" />
                
                {productSearchQuery && (
                  <div className="absolute top-full right-0 bg-white border border-inventory-gray mt-1 rounded-lg shadow-lg z-30 w-64 max-h-48 overflow-y-auto">
                    {products
                      .filter(p => p.isActive)
                      .filter(p => p.name.toLowerCase().includes(productSearchQuery.toLowerCase()) || p.sku.toLowerCase().includes(productSearchQuery.toLowerCase()))
                      .map(p => (
                        <div 
                          key={p.id} 
                          onClick={() => handleAddProductToQuote(p)}
                          className="p-2 hover:bg-surface-variant cursor-pointer text-xs flex justify-between font-mono"
                        >
                          <span className="truncate pr-2">{p.name}</span>
                          <span className="text-wood-brown font-bold shrink-0">{fmtCLP(p.price)}</span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>

            {/* List items block */}
            <div className="border border-inventory-gray rounded-lg overflow-hidden">
              <table className="w-full text-left border-collapse font-sans text-xs">
                <thead className="bg-[#442a22] text-white font-mono uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3 font-bold w-16">SKU</th>
                    <th className="p-3 font-bold">Descripción del Elemento</th>
                    <th className="p-3 font-bold w-24 text-center">Cant.</th>
                    <th className="p-3 font-bold w-28 text-right">Precio Unitario</th>
                    <th className="p-3 font-bold w-28 text-right">Subtotal</th>
                    <th className="p-3 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-inventory-gray bg-white text-on-surface">
                  {quotationItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-on-surface-variant font-mono">
                        No hay productos agregados a la cotización.
                      </td>
                    </tr>
                  ) : (
                    quotationItems.map((line, idx) => (
                      <tr key={line.product.id} className="hover:bg-surface-variant/20 transition-colors">
                        <td className="p-3 font-mono font-bold text-on-surface-variant">{line.product.sku}</td>
                        <td className="p-3 font-bold text-wood-brown leading-tight">
                          {line.product.name}
                          <span className="text-[10px] text-on-surface-variant font-normal block font-sans mt-0.5 line-clamp-1">{line.product.description}</span>
                        </td>
                        <td className="p-3 text-center">
                          <div className="inline-flex items-center gap-1 border border-inventory-gray rounded bg-background p-1 font-mono">
                            <button onClick={() => updateLineQty(idx, -1)} className="p-0.5 text-on-surface-variant hover:text-wood-brown"><Minus className="w-3.5 h-3.5" /></button>
                            <span className="w-6 font-bold text-sm text-center">{line.qty}</span>
                            <button onClick={() => updateLineQty(idx, 1)} className="p-0.5 text-on-surface-variant hover:text-wood-brown"><Plus className="w-3.5 h-3.5" /></button>
                          </div>
                        </td>
                        <td className="p-3 text-right font-mono text-on-surface-variant">{fmtCLP(line.product.price)}</td>
                        <td className="p-3 text-right font-mono font-bold text-wood-brown">{fmtCLP(line.product.price * line.qty)}</td>
                        <td className="p-3 text-center">
                          <button 
                            onClick={() => updateLineQty(idx, -line.qty)} 
                            className="text-on-surface-variant hover:text-red-600 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center text-xs text-on-surface-variant font-mono">
              <span>Artículos cotizados: {quotationItems.length} ({quotationItems.reduce((acc, it) => acc + it.qty, 0)} unidades en total)</span>
              <span>Todos los precios basados en catálogo de sucursal</span>
            </div>
          </section>

        </div>

        {/* Right side config area */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          {/* CONFIGURATION BAR (Image 8 style) */}
          <section className="bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs">
            <h3 className="font-bold text-sm uppercase font-mono tracking-wider text-wood-brown border-b border-inventory-gray pb-3 mb-4 flex items-center gap-1.5 md:gap-2">
              <Settings className="w-4 h-4 text-wood-brown" />
              <span>Configuración</span>
            </h3>

            <div className="flex flex-col gap-4">
              
              {/* Oferta duration */}
              <div className="flex justify-between items-center">
                <label htmlFor="quote-val" className="text-sm font-semibold text-on-surface">Vigencia Oferta</label>
                <select 
                  id="quote-val"
                  value={validityDays}
                  onChange={(e) => setValidityDays(Number(e.target.value))}
                  className="bg-background border border-inventory-gray rounded p-2 text-xs focus:ring-1 focus:ring-wood-brown cursor-pointer font-semibold"
                >
                  <option value={7}>7 días</option>
                  <option value={15}>15 días</option>
                  <option value={30}>30 días</option>
                  <option value={60}>60 días</option>
                </select>
              </div>

              {/* Discount selection */}
              <div className="flex justify-between items-center">
                <label htmlFor="quote-disc" className="text-sm font-semibold text-on-surface">Descuento (%)</label>
                <select 
                  id="quote-disc"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="bg-background border border-inventory-gray rounded p-2 text-xs focus:ring-1 focus:ring-wood-brown cursor-pointer font-semibold"
                >
                  <option value={0}>Sin Descuento</option>
                  <option value={5}>5%</option>
                  <option value={10}>10%</option>
                  <option value={15}>15%</option>
                </select>
              </div>

              {/* Apply IVA tax */}
              <div className="flex items-center gap-2 pt-2 border-t border-inventory-gray/60">
                <input 
                  type="checkbox" 
                  id="apply-iva"
                  checked={applyIva}
                  onChange={(e) => setApplyIva(e.target.checked)}
                  className="w-5 h-5 text-wood-brown border-inventory-gray rounded focus:ring-wood-brown cursor-pointer"
                />
                <label htmlFor="apply-iva" className="text-sm font-medium text-on-surface cursor-pointer select-none">Aplicar IVA (19%)</label>
              </div>

            </div>
          </section>

          {/* PRESUPUESTO CALCULATION PREVIEW BOX (matching Image 8 style) */}
          <section className="bg-[#442a22] text-white p-6 rounded-xl shadow-md relative overflow-hidden flex flex-col">
            <div className="absolute -right-8 -top-8 w-28 h-28 bg-[#5D4037] rounded-full opacity-40 blur-xl pointer-events-none"></div>
            
            <h3 className="font-bold text-sm tracking-widest font-mono text-[#ffdbd0] uppercase border-b border-[#5d4037] pb-3 mb-4 shrink-0">
              Resumen Presupuesto
            </h3>

            <div className="flex flex-col gap-3 text-xs font-mono mb-4 border-b border-[#5d4037] pb-4">
              <div className="flex justify-between">
                <span className="opacity-80">Subtotal Neto:</span>
                <span>{fmtCLP(getSubtotalNeto())}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">Descuento ({discountPercent}%):</span>
                <span>-{fmtCLP(getDiscountAmount())}</span>
              </div>
              <div className="flex justify-between">
                <span className="opacity-80">IVA Aplicado (19%):</span>
                <span>{fmtCLP(getIvaAmount())}</span>
              </div>
            </div>

            <div className="flex justify-between items-end">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#ffdbd0]">Total Cotizado</span>
              <span className="text-2xl font-black text-[#ffdea8] tracking-tight">{fmtCLP(getTotal())}</span>
            </div>
          </section>

          {/* Core action triggers */}
          <div className="flex flex-col gap-2">
            <button 
              onClick={handleGeneratePdf}
              disabled={isPdfGenerating || quotationItems.length === 0}
              className="w-full bg-wood-brown hover:bg-primary disabled:bg-inventory-gray text-white font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all text-sm select-none"
            >
              {isPdfGenerating ? <Loader className="w-5 h-5 animate-spin" /> : <Printer className="w-5 h-5" />}
              <span>Generar Cotización (PDF)</span>
            </button>
            <button 
              onClick={() => alert('La cotización se ha guardado temporalmente como borrador.')}
              disabled={quotationItems.length === 0}
              className="w-full bg-surface hover:bg-surface-variant border border-inventory-gray text-on-surface-variant hover:text-on-surface font-semibold py-2.5 rounded-lg flex items-center justify-center gap-1 text-xs cursor-pointer transition-colors shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Borrador</span>
            </button>
          </div>

        </div>

      </div>

      {/* CREATE NEW CLIENT DIALOG MODAL LAYOUT */}
      {isClientModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md border border-inventory-gray overflow-hidden shadow-2xl animate-scaleIn">
            
            <div className="bg-wood-brown text-white p-4">
              <h3 className="font-bold text-base flex items-center gap-1.5"><UserPlus className="w-5 h-5" /> Registro de Nuevo Cliente</h3>
            </div>

            <form onSubmit={handleCreateClient} className="p-6 flex flex-col gap-4">
              {clientError && (
                <p className="text-xs text-red-600 font-bold font-mono bg-red-50 p-2 border rounded border-red-200">{clientError}</p>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-xs font-mono font-bold text-on-surface-variant">RUT del Cliente *</label>
                <input 
                  type="text"
                  placeholder="Ej: 76.543.210-K"
                  value={newClient.rut}
                  onChange={(e) => setNewClient({...newClient, rut: e.target.value})}
                  className="p-2 bg-background border border-inventory-gray rounded focus:outline-none focus:ring-1 focus:ring-wood-brown"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-mono font-bold text-on-surface-variant">Nombre de Empresa o Razón Social *</label>
                <input 
                  type="text"
                  placeholder="Ej: Mueblería Central Ltda."
                  value={newClient.name}
                  onChange={(e) => setNewClient({...newClient, name: e.target.value})}
                  className="p-2 bg-background border border-inventory-gray rounded focus:outline-none focus:ring-1 focus:ring-wood-brown"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-mono font-bold text-on-surface-variant">Correo Electrónico *</label>
                <input 
                  type="email"
                  placeholder="ejemplo@muebles.com"
                  value={newClient.email}
                  onChange={(e) => setNewClient({...newClient, email: e.target.value})}
                  className="p-2 bg-background border border-inventory-gray rounded focus:outline-none"
                  required
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-mono font-bold text-on-surface-variant">Teléfono de Contacto</label>
                <input 
                  type="text"
                  placeholder="+56 9 1234 5678"
                  value={newClient.phone}
                  onChange={(e) => setNewClient({...newClient, phone: e.target.value})}
                  className="p-2 bg-background border border-inventory-gray rounded focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-mono font-bold text-on-surface-variant">Dirección</label>
                  <input 
                    type="text"
                    placeholder="Av. Providencia 123"
                    value={newClient.address}
                    onChange={(e) => setNewClient({...newClient, address: e.target.value})}
                    className="p-2 bg-background border border-inventory-gray rounded"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-mono font-bold text-on-surface-variant">Comuna</label>
                  <input 
                    type="text"
                    placeholder="Santiago"
                    value={newClient.commune}
                    onChange={(e) => setNewClient({...newClient, commune: e.target.value})}
                    className="p-2 bg-background border border-inventory-gray rounded"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end mt-4 pt-4 border-t">
                <button 
                  type="button" 
                  onClick={() => setIsClientModalOpen(false)}
                  className="px-4 py-2 border border-outline hover:bg-surface text-wood-brown font-semibold text-xs rounded"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-wood-brown text-white font-bold text-xs rounded"
                >
                  Crear e Instanciar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
