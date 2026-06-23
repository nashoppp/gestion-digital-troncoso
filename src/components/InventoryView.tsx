/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Package, Search, Plus, Minus, Download, HelpCircle, 
  Trash2, Edit3, Image as ImageIcon, Save, ArrowLeft, CheckCircle, 
  AlertTriangle, UploadCloud, MapPin, Eye, ToggleLeft, ToggleRight, Loader 
} from 'lucide-react';
import { FurnitureItem } from '../types';

interface InventoryViewProps {
  products: FurnitureItem[];
  onAddProduct: (prod: FurnitureItem) => void;
  onUpdateProduct: (prod: FurnitureItem) => void;
  onRegisterStockAction: (id: string, delta: number) => void;
}

export default function InventoryView({ products, onAddProduct, onUpdateProduct, onRegisterStockAction }: InventoryViewProps) {
  // Navigation states: 'list' | 'edit' | 'create'
  const [viewState, setViewState] = useState<'list' | 'edit' | 'create'>('list');
  const [selectedProduct, setSelectedProduct] = useState<FurnitureItem | null>(null);

  // Search and filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  // Input validation state
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Editable Product state (for edit/create form)
  const [formValues, setFormValues] = useState({
    sku: '',
    name: '',
    category: 'Sillas y Sillones',
    price: 0,
    stock: 0,
    minStock: 3,
    location: '',
    image: '',
    description: '',
    isActive: true
  });

  // Unique categories for filtering
  const categories = ['Todas', 'Sillas y Sillones', 'Mesas de Comedor', 'Camas', 'Almacenamiento'];

  // Handle Edit click
  const openEdit = (prod: FurnitureItem) => {
    setSelectedProduct(prod);
    setFormValues({
      sku: prod.sku,
      name: prod.name,
      category: prod.category,
      price: prod.price,
      stock: prod.stock,
      minStock: prod.minStock,
      location: prod.location,
      image: prod.image,
      description: prod.description,
      isActive: prod.isActive
    });
    setFormErrors({});
    setViewState('edit');
  };

  // Handle Create click
  const openCreate = () => {
    setSelectedProduct(null);
    setFormValues({
      sku: 'SIL-NEW-' + Math.floor(Math.random() * 900 + 100),
      name: '',
      category: 'Sillas y Sillones',
      price: 120000,
      stock: 10,
      minStock: 3,
      location: 'A1-01',
      image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&q=80&w=400',
      description: '',
      isActive: true
    });
    setFormErrors({});
    setViewState('create');
  };

  // Validate form "Heurística 5: Prevención de errores"
  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!formValues.name.trim()) {
      errors.name = 'Debe indicar el nombre del mueble.';
    }
    if (!formValues.sku.trim()) {
      errors.sku = 'El código SKU es obligatorio.';
    }
    if (formValues.price <= 0) {
      errors.price = 'Debe ingresar una cifra superior a cero en el precio.';
    }
    if (formValues.stock < 0) {
      errors.stock = 'La cantidad de stock no puede ser negativa.';
    }
    if (!formValues.location.trim()) {
      errors.location = 'Debe indicar una ubicación de bodega (pasillo-estante).';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save changes
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSaving(true);
    // Simular latencia de red "Heurística 1: Visibilidad del estado del sistema"
    setTimeout(() => {
      if (viewState === 'edit' && selectedProduct) {
        onUpdateProduct({
          ...selectedProduct,
          sku: formValues.sku,
          name: formValues.name,
          category: formValues.category,
          price: Number(formValues.price),
          stock: Number(formValues.stock),
          minStock: Number(formValues.minStock),
          location: formValues.location,
          image: formValues.image,
          description: formValues.description,
          isActive: formValues.isActive
        });
      } else if (viewState === 'create') {
        onAddProduct({
          id: 'p-' + Math.random().toString(36).substr(2, 9),
          sku: formValues.sku,
          name: formValues.name,
          category: formValues.category,
          price: Number(formValues.price),
          stock: Number(formValues.stock),
          minStock: Number(formValues.minStock),
          location: formValues.location,
          image: formValues.image,
          description: formValues.description,
          isActive: formValues.isActive
        });
      }
      setIsSaving(false);
      setViewState('list');
    }, 1000);
  };

  // Format currency
  const fmtCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="flex-1 min-h-screen text-on-surface bg-background flex flex-col font-sans">
      
      {/* SECTION 1: INVENTORY LIST VIEW */}
      {viewState === 'list' && (
        <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6 animate-fadeIn">
          
          {/* Page Title & actions */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-inventory-gray pb-4">
            <div>
              <h1 className="font-extrabold text-3xl tracking-tight text-wood-brown flex items-center gap-2">
                <Package className="w-8 h-8 text-wood-brown" /> Stock de Bodega
              </h1>
              <p className="text-on-surface-variant text-sm mt-1">
                GDT-HU-01 / GDT-HU-05: Control de entradas, salidas y catálogo de muebles.
              </p>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => alert('Manifiesto CSV exportado con éxito a descargas.')} 
                className="bg-white border border-inventory-gray hover:bg-surface-variant text-on-surface font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" /> Exportar CSV
              </button>
              <button 
                onClick={openCreate}
                className="bg-wood-brown hover:bg-primary text-white font-bold text-xs px-4 py-2.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow-sm select-none"
              >
                <Plus className="w-4 h-4" /> Nuevo Producto
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="bg-surface border border-inventory-gray p-6 rounded-xl flex flex-col md:flex-row gap-4 shadow-xs">
            <div className="flex-grow">
              <label htmlFor="inv-search" className="block text-xs font-mono font-bold text-on-surface-variant uppercase mb-2">Buscador Principal</label>
              <div className="relative">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-4 top-1/2 transform -translate-y-1/2" />
                <input 
                  type="text" 
                  id="inv-search"
                  placeholder="Escanee código de barra o ingrese nombre / SKU del mueble..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-background border border-inventory-gray rounded-lg pl-10 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:ring-1 focus:ring-wood-brown transition-colors"
                />
              </div>
            </div>

            <div className="w-full md:w-64">
              <label htmlFor="inv-cat" className="block text-xs font-mono font-bold text-on-surface-variant uppercase mb-2">Categorías</label>
              <select 
                id="inv-cat"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full bg-background border border-inventory-gray rounded-lg p-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-wood-brown cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat === 'Todas' ? 'Todas las Categorías' : cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Interactive Products Table matching Image 6 precise layout style */}
          <div className="bg-surface border border-inventory-gray rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead className="bg-wood-brown text-white font-mono text-xs uppercase tracking-wider">
                  <tr>
                    <th className="p-4 font-bold w-20">Foto</th>
                    <th className="p-4 font-bold">Nombre del Mueble</th>
                    <th className="p-4 font-bold w-36">SKU</th>
                    <th className="p-4 font-bold w-40">Categoría</th>
                    <th className="p-4 font-bold w-40 text-right">Precio (CLP)</th>
                    <th className="p-4 font-bold w-28 text-center">Stock</th>
                    <th className="p-4 font-bold text-right pr-6">Acciones (Reg. Stock)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-inventory-gray font-sans text-sm text-on-surface">
                  {(() => {
                    const filteredInventory = products
                      .filter(p => categoryFilter === 'Todas' || p.category === categoryFilter)
                      .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase()));

                    if (filteredInventory.length === 0) {
                      return (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-rose-700 bg-rose-50/50 font-medium">
                            <div className="flex flex-col items-center gap-2">
                              <AlertTriangle className="w-8 h-8 text-rose-600 animate-pulse" />
                              <span className="font-bold text-base">Producto inexistente</span>
                              <span className="text-xs text-stone-500 font-mono">El término "{searchQuery}" no corresponde a ningún mueble registrado en nuestro catálogo de bodega.</span>
                            </div>
                          </td>
                        </tr>
                      );
                    }

                    return filteredInventory.map(prod => {
                      const isCritical = prod.stock <= prod.minStock;
                      const isOutOfStock = prod.stock === 0;

                      return (
                        <tr 
                          key={prod.id} 
                          className="hover:bg-surface-variant/30 transition-colors group"
                        >
                          <td className="p-4">
                            <div className="w-12 h-12 rounded overflow-hidden border border-inventory-gray bg-gray-100 shrink-0">
                              <img alt={prod.name} src={prod.image} className="w-full h-full object-cover" />
                            </div>
                          </td>
                          <td className="p-4 font-bold text-wood-brown">
                            <div className="flex flex-col">
                              <span>{prod.name}</span>
                              <span className="text-xs text-on-surface-variant font-mono font-normal">Ubicación: {prod.location}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="bg-surface-variant text-on-surface-variant font-mono font-bold text-xs px-2.5 py-1 rounded inline-block">
                              {prod.sku}
                            </span>
                          </td>
                          <td className="p-4 text-on-surface-variant">{prod.category}</td>
                          <td className="p-4 text-right font-bold text-wood-brown">{fmtCLP(prod.price)}</td>
                          
                          {/* Stock pills matching Image 6 with bold bordered boxes */}
                          <td className="p-4 text-center">
                            <div className="inline-flex flex-col items-center">
                              <span className={`inline-flex items-center justify-center w-11 h-11 border-2 font-bold font-mono text-sm rounded ${
                                isOutOfStock 
                                  ? 'border-red-600 bg-red-50 text-red-700' 
                                  : isCritical 
                                    ? 'border-orange-500 bg-orange-50 text-orange-600' 
                                    : 'border-green-600 bg-green-50 text-green-700'
                              }`}>
                                {prod.stock}
                              </span>
                              {isOutOfStock && <span className="text-[10px] text-red-600 font-bold font-mono mt-1 uppercase">Agotado</span>}
                              {!isOutOfStock && isCritical && <span className="text-[10px] text-orange-500 font-bold font-mono mt-1 uppercase">Crítico</span>}
                            </div>
                          </td>

                          {/* Action triggers */}
                          <td className="p-4 text-right pr-6">
                            <div className="flex justify-end items-center gap-3">
                              {/* Stock manipulation buttons */}
                              <div className="flex items-center gap-1.5 shrink-0 bg-background border border-inventory-gray p-1 rounded-lg">
                                <button 
                                  onClick={() => onRegisterStockAction(prod.id, 1)}
                                  className="bg-green-50 hover:bg-green-600 hover:text-white text-green-700 font-bold text-xs px-2 py-1.5 rounded flex items-center gap-0.5 cursor-pointer select-none transition-all"
                                  title="Registrar Entrada físico (+1)"
                                >
                                  <Plus className="w-3 h-3" /> Ent
                                </button>
                                <button 
                                  disabled={prod.stock <= 0}
                                  onClick={() => onRegisterStockAction(prod.id, -1)}
                                  className="bg-red-50 hover:bg-red-600 hover:text-white text-red-700 disabled:bg-inventory-gray disabled:hover:text-on-surface-variant font-bold text-xs px-2 py-1.5 rounded flex items-center gap-0.5 cursor-pointer select-none transition-all"
                                  title="Registrar Salida físico (-1)"
                                >
                                  <Minus className="w-3 h-3" /> Sal
                                </button>
                              </div>

                              {/* Edit trigger button */}
                              <button 
                                onClick={() => openEdit(prod)}
                                className="text-on-surface-variant hover:text-wood-brown hover:bg-surface-variant p-2 rounded-full cursor-pointer transition-colors shrink-0" 
                                title="Editar elemento en el catálogo web (HU-05)"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
            
            <div className="bg-surface p-4 border-t border-inventory-gray flex items-center justify-between font-mono text-xs text-on-surface-variant shrink-0">
              <span>Mostrando {products.length} productos registrados</span>
              <span className="text-on-surface-variant italic">Terminal de Bodega - Acceso Seguro</span>
            </div>
          </div>

        </div>
      )}

      {/* SECTION 2: WEB CATALOG DETAILED PRODUCT EDITOR (HU-05 - matching Image 9 precise layout style) */}
      {(viewState === 'edit' || viewState === 'create') && (
        <div className="p-4 md:p-8 max-w-5xl mx-auto w-full flex flex-col gap-6 animate-fadeIn">
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <button 
                onClick={() => setViewState('list')} 
                className="text-on-surface-variant hover:text-wood-brown font-mono font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer mb-2"
              >
                <ArrowLeft className="w-4 h-4" /> Cancelar y Volver al Inventario
              </button>
              <h1 className="font-extrabold text-2xl tracking-tight text-wood-brown flex items-center gap-2">
                <Edit3 className="w-6 h-6" /> {viewState === 'edit' ? 'Editar Producto' : 'Nuevo Catálogo de Producto'}
              </h1>
              <p className="text-on-surface-variant text-xs font-mono font-bold uppercase mt-1">SKU: {formValues.sku}</p>
            </div>

            <div className="flex gap-2">
              <button 
                type="button"
                onClick={() => setViewState('list')}
                className="bg-white border-2 border-outline hover:bg-surface-variant text-wood-brown font-semibold text-xs px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button 
                type="button"
                disabled={isSaving}
                onClick={handleSave}
                className="bg-wood-brown hover:bg-primary text-white font-bold text-xs px-6 py-2.5 rounded-lg flex items-center gap-1 cursor-pointer shadow-sm select-none"
              >
                {isSaving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Guardar Cambios</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start uppercase-none">
            {/* Left form details */}
            <div className="lg:col-span-2 flex flex-col gap-6">
              
              {/* Basic Info Card */}
              <div className="bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-5">
                <h3 className="font-bold text-md text-wood-brown uppercase font-mono border-b border-inventory-gray pb-2 flex items-center gap-1">
                  <span>Información Básica</span>
                </h3>

                <div className="flex flex-col gap-1">
                  <label htmlFor="prod-name" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Nombre del producto</label>
                  <input 
                    type="text" 
                    id="prod-name"
                    value={formValues.name}
                    onChange={(e) => setFormValues({...formValues, name: e.target.value})}
                    className={`p-3 bg-background border rounded-lg focus:outline-none focus:ring-1 ${formErrors.name ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                  />
                  {formErrors.name && (
                    <span className="text-xs text-red-600 font-bold font-mono flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> {formErrors.name}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="prod-cat" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Categoría</label>
                    <select 
                      id="prod-cat"
                      value={formValues.category}
                      onChange={(e) => setFormValues({...formValues, category: e.target.value})}
                      className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown cursor-pointer"
                    >
                      <option value="Sillas y Sillones">Sillas y Sillones</option>
                      <option value="Mesas de Comedor">Mesas de Comedor</option>
                      <option value="Camas">Camas</option>
                      <option value="Almacenamiento">Almacenamiento</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="prod-price" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Precio (CLP)</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-on-surface-variant font-bold">$</span>
                      <input 
                        type="number" 
                        id="prod-price"
                        value={formValues.price}
                        onChange={(e) => setFormValues({...formValues, price: Number(e.target.value)})}
                        className={`w-full p-3 pl-7 bg-background border rounded-lg focus:outline-none focus:ring-1 ${formErrors.price ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                      />
                    </div>
                    {formErrors.price && (
                      <span className="text-xs text-red-600 font-bold font-mono flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5" /> {formErrors.price}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="prod-desc" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Descripción de Catálogo</label>
                  <textarea 
                    id="prod-desc"
                    rows={4}
                    value={formValues.description}
                    onChange={(e) => setFormValues({...formValues, description: e.target.value})}
                    placeholder="Ingrese detalles sobre maderas nobles utilizadas, terminaciones, dimensiones, etc."
                    className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label htmlFor="prod-sku" className="text-xs font-mono font-bold text-on-surface-variant uppercase">SKU Código Interno de Venta</label>
                  <input 
                    type="text" 
                    id="prod-sku"
                    disabled={viewState === 'edit'}
                    value={formValues.sku}
                    onChange={(e) => setFormValues({...formValues, sku: e.target.value})}
                    className="p-3 bg-gray-50 border border-inventory-gray rounded-lg disabled:opacity-75 focus:outline-none font-mono"
                  />
                </div>

              </div>

              {/* Physical Inventory Card */}
              <div className="bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-5">
                <h3 className="font-bold text-md text-wood-brown uppercase font-mono border-b border-inventory-gray pb-2">
                  Detalles Físicos de Inventario en Bodega
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="prod-stock" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Stock Inicial</label>
                    <input 
                      type="number" 
                      id="prod-stock"
                      value={formValues.stock}
                      onChange={(e) => setFormValues({...formValues, stock: Number(e.target.value)})}
                      className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="prod-min" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Mínimo Crítico</label>
                    <input 
                      type="number" 
                      id="prod-min"
                      value={formValues.minStock}
                      onChange={(e) => setFormValues({...formValues, minStock: Number(e.target.value)})}
                      className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="prod-loc" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Ubicación Pasillo-Estante</label>
                    <input 
                      type="text" 
                      id="prod-loc"
                      value={formValues.location}
                      onChange={(e) => setFormValues({...formValues, location: e.target.value})}
                      placeholder="Ej: A4-02"
                      className={`p-3 bg-background border rounded-lg focus:outline-none ${formErrors.location ? 'border-red-600' : 'border-inventory-gray'}`}
                    />
                  </div>
                </div>
              </div>

            </div>

            {/* Right Media Upload & Status Columns (Image 9 style) */}
            <div className="flex flex-col gap-6">
              
              {/* Media Card Preview */}
              <div className="bg-surface border border-inventory-gray rounded-xl p-5 shadow-xs flex flex-col gap-4">
                <h3 className="font-bold text-xs uppercase font-mono text-wood-brown border-b border-inventory-gray pb-1">
                  Imágenes Ilustrativas
                </h3>

                {formValues.image ? (
                  <div className="aspect-square w-full rounded border overflow-hidden relative group bg-background">
                    <img alt="Previsualización" src={formValues.image} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 bg-wood-brown text-white text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold shadow">Principal</span>
                  </div>
                ) : (
                  <div className="aspect-square w-full rounded-md border-2 border-dashed border-inventory-gray flex flex-col items-center justify-center gap-1 text-on-surface-variant p-4">
                    <ImageIcon className="w-12 h-12 opacity-50" />
                    <span className="text-xs font-medium">Sin imagen seleccionada</span>
                  </div>
                )}

                {/* Sub thumbnails simulator */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="aspect-square rounded border border-inventory-gray overflow-hidden bg-gray-100 cursor-pointer hover:opacity-85 transition-opacity">
                    <img alt="Sub view" src={formValues.image || 'https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=200'} className="w-full h-full object-cover" />
                  </div>
                  <div className="aspect-square rounded border-2 border-dashed border-inventory-gray flex items-center justify-center text-on-surface-variant/50 hover:bg-surface-variant cursor-pointer transition-colors">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div className="aspect-square rounded border-2 border-dashed border-inventory-gray flex items-center justify-center text-on-surface-variant/50 hover:bg-surface-variant cursor-pointer transition-colors">
                    <Plus className="w-4 h-4" />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 mt-2">
                  <label htmlFor="prod-img" className="text-xs font-mono font-bold text-on-surface-variant uppercase">Pegar Enlace de Imagen</label>
                  <input 
                    type="text" 
                    id="prod-img"
                    value={formValues.image}
                    onChange={(e) => setFormValues({...formValues, image: e.target.value})}
                    placeholder="URL de fotografía digital..."
                    className="p-2 bg-background border border-inventory-gray rounded text-xs focus:ring-1 focus:ring-wood-brown"
                  />
                </div>
              </div>

              {/* Status checkboxes */}
              <div className="bg-surface border border-inventory-gray rounded-xl p-5 shadow-xs flex flex-col gap-4">
                <h3 className="font-bold text-xs uppercase font-mono text-wood-brown border-b border-inventory-gray pb-1">
                  Visibilidad del Catálogo
                </h3>

                <div className="flex items-center gap-3 cursor-pointer select-none" onClick={() => setFormValues({...formValues, isActive: !formValues.isActive})}>
                  {formValues.isActive ? (
                    <CheckCircle className="w-6 h-6 text-green-700 font-bold shrink-0" />
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-inventory-gray shrink-0"></div>
                  )}
                  <div>
                    <p className="text-sm font-bold text-on-surface">Activo en catálogo web</p>
                    <p className="text-xs text-on-surface-variant leading-tight mt-0.5">El producto se mostrará a los clientes de e-commerce.</p>
                  </div>
                </div>
              </div>

            </div>

          </form>
        </div>
      )}

    </div>
  );
}
