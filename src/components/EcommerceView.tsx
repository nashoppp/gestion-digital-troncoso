/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Sofa, ShoppingCart, User, Search, Trash2, Plus, Minus, 
  Truck, Lock, ArrowLeft, CheckCircle, AlertCircle, Calendar, 
  MapPin, CreditCard, ArrowRight, HelpCircle, Activity, 
  Award, ShieldCheck, PhoneCall, Sparkles 
} from 'lucide-react';
import { FurnitureItem, CartItem, Client } from '../types';

interface EcommerceViewProps {
  products: FurnitureItem[];
  onProductStockChange: (productId: string, newStock: number) => void;
  goToTracking: (orderId: string) => void;
}

export default function EcommerceView({ products, onProductStockChange, goToTracking }: EcommerceViewProps) {
  const [currentSection, setCurrentSection] = useState<'home' | 'catalog' | 'cart' | 'checkout' | 'payment' | 'done'>('home');
  const [cart, setCart] = useState<CartItem[]>([]);
  
  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(1500000);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Shipping form state
  const [formValues, setFormValues] = useState({
    fullName: '',
    email: '',
    phone: '',
    region: 'rm',
    commune: '',
    address: '',
    notes: ''
  });
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [paymentError, setPaymentError] = useState<string>('');

  // Payment State
  const [paymentMethod, setPaymentMethod] = useState<'credit' | 'debit' | 'transfer'>('credit');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    expiry: '',
    cvv: '',
    holder: ''
  });

  // Simulated Loaders "Visibilidad del estado del sistema (Heurística 1)"
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [confirmedOrderId] = useState<string>('TRN-2024-9876');

  // Format currency
  const fmtCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(val);
  };

  const getSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  };

  const categories = ['All', 'Sillas y Sillones', 'Mesas de Comedor', 'Camas', 'Almacenamiento'];

  // Sync sample cart with some items if empty
  useEffect(() => {
    if (cart.length === 0 && products.length > 0) {
      setCart([
        { product: products[0], quantity: 1 },
        { product: products[1], quantity: 1 }
      ]);
    }
  }, [products]);

  const addToCart = (product: FurnitureItem) => {
    if (product.stock <= 0) return;
    const existingIndex = cart.findIndex(it => it.product.id === product.id);
    if (existingIndex > -1) {
      const activeQty = cart[existingIndex].quantity;
      if (activeQty < product.stock) {
        const newCart = [...cart];
        newCart[existingIndex].quantity += 1;
        setCart(newCart);
      }
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    const existingIndex = cart.findIndex(it => it.product.id === productId);
    if (existingIndex > -1) {
      const newCart = [...cart];
      const maxAvailable = newCart[existingIndex].product.stock;
      const expectedQty = newCart[existingIndex].quantity + delta;

      if (expectedQty <= 0) {
        newCart.splice(existingIndex, 1);
      } else if (expectedQty <= maxAvailable) {
        newCart[existingIndex].quantity = expectedQty;
      } else {
        // Prevención de errores: Notificación amigable de límite
        alert(`Lo sentimos, el stock disponible para este mueble es de ${maxAvailable} unidades.`);
        return;
      }
      setCart(newCart);
    }
  };

  const removeItem = (productId: string) => {
    setCart(cart.filter(it => it.product.id !== productId));
  };

  // Validate form "Prevención de errores (Heurística 5)"
  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formValues.fullName.trim()) {
      newErrors.fullName = 'Debe ingresar su nombre completo.';
    } else if (formValues.fullName.trim().split(' ').length < 2) {
      newErrors.fullName = 'Por favor, ingrese nombre y apellido.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formValues.email) {
      newErrors.email = 'Debe ingresar un correo electrónico.';
    } else if (!emailRegex.test(formValues.email)) {
      newErrors.email = 'El formato del correo no es válido (ej: juan@ejemplo.com).';
    }

    if (!formValues.phone) {
      newErrors.phone = 'Debe ingresar un teléfono de contacto.';
    } else if (formValues.phone.length < 8) {
      newErrors.phone = 'El número debe tener al menos 8 dígitos.';
    }

    if (!formValues.commune) {
      newErrors.commune = 'Debe seleccionar una comuna para el despacho.';
    }

    if (!formValues.address.trim()) {
      newErrors.address = 'Debe ingresar la dirección completa (Calle, Número, Depto).';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setCurrentSection('payment');
    }
  };

  // Validate Payment card inputs
  const handlePayment = () => {
    if (paymentMethod === 'transfer') {
      executePaymentSequence();
      return;
    }
    
    // Simple validation for credit/debit
    const cardNumberClean = cardDetails.number.replace(/\s/g, '');
    if (cardNumberClean.length < 16) {
      setPaymentError('Tarjeta inválida. El número de tarjeta debe tener 16 dígitos.');
      return;
    }

    // Let's also check if card number starts with standard networks (3, 4, 5) or is clearly dummy
    if (!['3', '4', '5'].includes(cardNumberClean[0])) {
      setPaymentError('Tarjeta inválida. El número debe comenzar con 3, 4 o 5.');
      return;
    }

    if (!cardDetails.expiry || !cardDetails.expiry.includes('/')) {
      setPaymentError('Tarjeta inválida. Indique una fecha de vencimiento válida (MM/AA).');
      return;
    }

    const expiryParts = cardDetails.expiry.split('/');
    if (expiryParts.length !== 2) {
      setPaymentError('Tarjeta inválida. La fecha de vencimiento debe tener el formato MM/AA.');
      return;
    }

    const month = parseInt(expiryParts[0], 10);
    let year = parseInt(expiryParts[1], 10);

    if (isNaN(month) || isNaN(year) || month < 1 || month > 12) {
      setPaymentError('Tarjeta inválida. Fecha de vencimiento con mes o año no válidos.');
      return;
    }

    // If year is 4 digits, normalize to 2 digits
    if (year >= 100) {
      year = year % 100;
    }

    // Current date is June 2026 -> month 6, year 26
    const currentYearShort = 26;
    const currentMonth = 6;

    if (year < currentYearShort || (year === currentYearShort && month < currentMonth)) {
      setPaymentError('Tarjeta vencida. Por favor use una tarjeta de crédito o débito vigente.');
      return;
    }

    if (cardDetails.cvv.length < 3) {
      setPaymentError('Tarjeta inválida. El código CVV de seguridad debe tener 3 dígitos.');
      return;
    }
    if (!cardDetails.holder.trim()) {
      setPaymentError('Tarjeta inválida. Ingrese el nombre tal como aparece en la tarjeta.');
      return;
    }

    setPaymentError('');
    executePaymentSequence();
  };

  const executePaymentSequence = () => {
    setIsProcessing(true);
    // Simular latencia de red y visibilidad de estado (Heurística 1) con 1.5s
    setTimeout(() => {
      // Deduct stock from global app
      cart.forEach(item => {
        const nextStock = Math.max(0, item.product.stock - item.quantity);
        onProductStockChange(item.product.id, nextStock);
      });
      setIsProcessing(false);
      setCurrentSection('done');
    }, 1500);
  };

  return (
    <div className="flex-1 min-h-screen text-on-surface bg-background flex flex-col font-sans relative">
      {/* Ecommerce Header */}
      <header className="bg-surface border-b border-inventory-gray py-4 px-6 sticky top-0 z-20 shadow-xs flex justify-between items-center transition-colors">
        <div className="flex items-center gap-2">
          {currentSection !== 'home' && (
            <button 
              onClick={() => {
                if (currentSection === 'catalog') setCurrentSection('home');
                else if (currentSection === 'cart') setCurrentSection('catalog');
                else if (currentSection === 'checkout') setCurrentSection('cart');
                else if (currentSection === 'payment') setCurrentSection('checkout');
                else if (currentSection === 'done') { setCart([]); setCurrentSection('home'); }
              }}
              className="text-wood-brown hover:bg-surface-variant p-2 rounded-full cursor-pointer transition-colors"
              aria-label="Volver atrás/Control de usuario"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <Sofa className="w-6 h-6 text-wood-brown" />
            <span className="font-bold text-lg text-wood-brown">Muebles Troncoso <span className="text-xs bg-wood-brown/10 px-2 py-0.5 rounded text-wood-brown">TIENDA ONLINE</span></span>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setCurrentSection('catalog')} 
            className={`font-medium text-sm hover:text-wood-brown cursor-pointer ${currentSection === 'catalog' ? 'text-wood-brown font-bold' : 'text-on-surface-variant'}`}
          >
            Catálogo
          </button>
          
          <button 
            onClick={() => setCurrentSection('cart')} 
            className="relative font-medium text-sm hover:text-wood-brown cursor-pointer p-2 flex items-center gap-1 bg-wood-brown/5 rounded border border-wood-brown/10 text-wood-brown"
            aria-label={`Ver carrito, ${cart.reduce((sum, item) => sum + item.quantity, 0)} elementos`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full flex flex-col">
        
        {/* SECTION: HOME */}
        {currentSection === 'home' && (
          <div className="flex-grow flex flex-col gap-12 py-6 animate-fadeIn">
            {/* Hero Panel */}
            <div className="relative rounded-2xl overflow-hidden min-h-[460px] flex items-center bg-wood-brown text-white shadow-lg">
              <div className="absolute inset-0 z-0">
                <img 
                  alt="Taller de herencia carpintera" 
                  src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=1200" 
                  className="w-full h-full object-cover opacity-35"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-wood-brown via-wood-brown/80 to-transparent"></div>
              </div>
              <div className="relative z-10 max-w-xl p-8 md:p-12 flex flex-col items-start gap-6">
                <div className="bg-primary-container px-3 py-1 rounded text-xs font-mono uppercase tracking-wider text-natural-light flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Diseño & Artesanía Tradicional
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  Artesanía que Trasciende Generaciones
                </h1>
                <p className="text-base text-gray-200">
                  Cada mueble de madera noble es diseñado en nuestro taller familiar y terminado con cortes de alta precisión digital para perdurar toda la vida.
                </p>
                <button 
                  onClick={() => setCurrentSection('catalog')}
                  className="bg-natural-border text-wood-brown hover:bg-white transition-all font-bold px-6 py-3.5 rounded-lg shadow flex items-center gap-2 cursor-pointer group active:scale-95"
                >
                  Ver Catálogo de Productos
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Values */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-surface rounded-xl border border-inventory-gray shadow-xs flex items-start gap-4">
                <div className="bg-wood-brown/10 p-3 rounded-full text-wood-brown shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-wood-brown mb-1">Madera Sustentable</h3>
                  <p className="text-sm text-on-surface-variant">Origen forestal de fuentes chilenas 100% controladas y responsables.</p>
                </div>
              </div>
              <div className="p-6 bg-surface rounded-xl border border-inventory-gray shadow-xs flex items-start gap-4">
                <div className="bg-wood-brown/10 p-3 rounded-full text-wood-brown shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-wood-brown mb-1">Despacho Confiable</h3>
                  <p className="text-sm text-on-surface-variant">Monitoreo en tiempo real de su mueble directo del taller a su living.</p>
                </div>
              </div>
              <div className="p-6 bg-surface rounded-xl border border-inventory-gray shadow-xs flex items-start gap-4">
                <div className="bg-wood-brown/10 p-3 rounded-full text-wood-brown shrink-0">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-wood-brown mb-1">Garantía de Por Vida</h3>
                  <p className="text-sm text-on-surface-variant">Estructuras ensambladas de manera tradicional que resisten décadas.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SECTION: CATALOG */}
        {currentSection === 'catalog' && (
          <div className="flex-grow flex flex-col md:flex-row gap-8 py-4 animate-fadeIn">
            {/* Left Filter Column */}
            <aside className="w-full md:w-64 bg-surface rounded-2xl border border-inventory-gray p-6 self-start shadow-xs flex flex-col gap-6">
              <div>
                <h2 className="font-bold text-lg mb-4 text-wood-brown pb-2 border-b border-inventory-gray flex items-center gap-2">
                  <span>Filtros</span>
                </h2>
                
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-on-surface-variant mb-3">Categorías</h3>
                <div className="flex flex-col gap-2">
                  {categories.map(cat => (
                    <button 
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-left text-sm py-1 px-2 rounded-md hover:bg-surface-variant transition-colors cursor-pointer ${
                        (cat === 'All' && selectedCategory === 'All') || selectedCategory === cat 
                          ? 'bg-wood-brown/10 text-wood-brown font-bold' 
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {cat === 'All' ? 'Ver Todas' : cat}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-on-surface-variant mb-2">Precio Máximo</h3>
                <input 
                  type="range" 
                  min={50000} 
                  max={1500000} 
                  step={50000}
                  value={maxPrice} 
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-wood-brown mb-2 cursor-pointer"
                />
                <div className="flex justify-between text-xs text-on-surface-variant">
                  <span>{fmtCLP(50000)}</span>
                  <span className="font-bold text-wood-brown">{fmtCLP(maxPrice)}</span>
                </div>
              </div>
            </aside>

            {/* Right Product Grid */}
            <div className="flex-1 flex flex-col gap-6">
              {/* Grid Bar */}
              <div className="flex flex-col sm:flex-row justify-between items-center bg-surface border border-inventory-gray p-4 rounded-xl gap-4">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input 
                    type="text" 
                    placeholder="Buscar por mueble..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown"
                    aria-label="Buscar productos"
                  />
                </div>
                <div className="text-xs text-on-surface-variant shrink-0 font-mono">
                  Mostrando {products.filter(p => p.isActive).length} creaciones disponibles
                </div>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products
                  .filter(p => p.isActive)
                  .filter(p => selectedCategory === 'All' || p.category === selectedCategory)
                  .filter(p => p.price <= maxPrice)
                  .filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(prod => (
                    <div 
                      key={prod.id} 
                      className="bg-surface rounded-2xl border border-inventory-gray overflow-hidden flex flex-col group hover:shadow-md transition-all relative"
                    >
                      {/* Image container */}
                      <div className="h-56 overflow-hidden relative bg-gray-100">
                        <img 
                          alt={prod.name} 
                          src={prod.image} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {prod.stock <= 0 ? (
                          <div className="absolute top-3 right-3 bg-red-600 text-white text-xs px-2 py-1 rounded font-bold font-mono">
                            AGOTADO
                          </div>
                        ) : prod.stock <= prod.minStock ? (
                          <div className="absolute top-3 right-3 bg-orange-600 text-white text-xs px-2 py-1 rounded font-bold font-mono">
                            ¡ÚLTIMOS {prod.stock}!
                          </div>
                        ) : (
                          <div className="absolute top-3 right-3 bg-green-700 text-white text-xs px-2 py-1 rounded font-bold font-mono">
                            EN STOCK
                          </div>
                        )}
                      </div>

                      {/* Info & CTA */}
                      <div className="p-5 flex-grow flex flex-col justify-between gap-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs uppercase tracking-widest font-mono text-on-surface-variant">{prod.category}</span>
                          <h3 className="font-bold text-lg text-wood-brown leading-tight h-12 overflow-hidden">{prod.name}</h3>
                          <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">{prod.description}</p>
                          <span className="text-xs text-gray-500 font-mono mt-2">SKU: {prod.sku}</span>
                        </div>

                        <div className="flex justify-between items-center border-t border-inventory-gray pt-3 mt-1">
                          <div className="font-bold text-xl text-wood-brown">{fmtCLP(prod.price)}</div>
                          <button 
                            disabled={prod.stock <= 0}
                            onClick={() => addToCart(prod)}
                            className="bg-wood-brown text-white disabled:bg-stone-300 disabled:text-stone-500 disabled:border disabled:border-stone-200 hover:bg-wood-brown/95 font-bold text-xs px-3.5 py-2.5 rounded-lg cursor-pointer transition-all active:scale-95 disabled:active:scale-100"
                          >
                            {prod.stock <= 0 ? 'Stock Agotado' : 'Agregar al Carro'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION: CART CONTAINER */}
        {currentSection === 'cart' && (
          <div className="flex-grow flex flex-col gap-6 py-4 animate-fadeIn">
            <h1 className="text-3xl font-bold text-wood-brown border-b border-inventory-gray pb-2 flex items-center gap-2">
              <ShoppingCart className="w-7 h-7" /> Tu Carrito
            </h1>

            {cart.length === 0 ? (
              <div className="text-center py-20 bg-surface rounded-2xl border border-inventory-gray flex flex-col items-center gap-4">
                <ShoppingCart className="w-16 h-16 text-on-surface-variant opacity-40" />
                <p className="text-on-surface-variant font-medium">El carrito de compras está vacío.</p>
                <button 
                  onClick={() => setCurrentSection('catalog')} 
                  className="bg-wood-brown text-white font-bold px-5 py-2.5 rounded-lg hover:bg-wood-brown/95 transition-colors cursor-pointer"
                >
                  Explorar Catálogo de Muebles
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* List items */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                  {cart.map(item => (
                    <article 
                      key={item.product.id} 
                      className="bg-surface border border-inventory-gray rounded-xl p-4 flex flex-col sm:flex-row gap-4 relative shadow-xs"
                    >
                      <div className="w-28 h-28 shrink-0 rounded-lg overflow-hidden bg-gray-100 border border-inventory-gray">
                        <img alt={item.product.name} src={item.product.image} className="w-full h-full object-cover" />
                      </div>
                      
                      <div className="flex-grow flex flex-col justify-between py-1">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h3 className="font-bold text-lg text-wood-brown">{item.product.name}</h3>
                            <p className="text-xs text-on-surface-variant font-mono mt-1 uppercase">SKU: {item.product.sku}</p>
                          </div>
                          
                          <button 
                            onClick={() => removeItem(item.product.id)}
                            className="text-on-surface-variant hover:text-red-600 p-2 cursor-pointer transition-colors hover:bg-red-50 rounded-full"
                            aria-label={`Eliminar ${item.product.name} del carro`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="flex justify-between items-end mt-4">
                          {/* Counter */}
                          <div className="flex items-center bg-background border border-inventory-gray rounded-md">
                            <button 
                              onClick={() => updateQuantity(item.product.id, -1)}
                              className="p-1.5 hover:bg-surface-variant transition-colors rounded-l-md text-wood-brown cursor-pointer"
                              aria-label="Disminuir cantidad"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="font-mono text-sm px-3 select-none text-wood-brown font-bold" aria-label={`Cantidad ${item.quantity}`}>
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => updateQuantity(item.product.id, 1)}
                              className="p-1.5 hover:bg-surface-variant transition-colors rounded-r-md text-wood-brown cursor-pointer"
                              disabled={item.quantity >= item.product.stock}
                              aria-label="Aumentar cantidad"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="text-right">
                            <p className="text-xs text-green-700 font-bold mb-1 flex items-center justify-end gap-1 font-mono">
                              <CheckCircle className="w-3.5 h-3.5" /> En stock ({item.product.stock})
                            </p>
                            <p className="font-bold text-lg text-wood-brown">{fmtCLP(item.product.price * item.quantity)}</p>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                  
                  {/* Shopping Data trigger */}
                  <div className="bg-surface-container-low p-5 rounded-xl border border-inventory-gray text-right">
                    <button 
                      onClick={() => setCurrentSection('checkout')}
                      className="bg-wood-brown text-white hover:bg-wood-brown/95 px-6 py-3 rounded-lg font-bold shadow transition-colors inline-flex items-center gap-2 cursor-pointer select-none"
                    >
                      Proceder a los Datos de Envío
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Summary bar */}
                <aside className="lg:col-span-4 bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-6">
                  <h2 className="font-bold text-lg text-wood-brown border-b border-inventory-gray pb-3">Resumen del Pedido</h2>
                  
                  <div className="flex flex-col gap-2 font-mono text-sm">
                    <div className="flex justify-between text-on-surface-variant">
                      <span>Subtotal ({cart.reduce((s, it) => s + it.quantity, 0)} items)</span>
                      <span>{fmtCLP(getSubtotal())}</span>
                    </div>
                    <div className="flex justify-between text-on-surface-variant">
                      <span>Costo de Despacho</span>
                      <span className="text-green-700 font-bold uppercase">GRATIS</span>
                    </div>
                  </div>

                  <div className="border-t border-inventory-gray pt-4 flex flex-col gap-4">
                    <div className="flex justify-between items-end">
                      <span className="font-bold text-on-surface">Total:</span>
                      <span className="font-extrabold text-2xl text-wood-brown tracking-tight">{fmtCLP(getSubtotal())}</span>
                    </div>
                    <span className="text-xs text-on-surface-variant text-right font-mono">Impuestos de aduana e IVA incluidos</span>
                  </div>
                </aside>
              </div>
            )}
          </div>
        )}

        {/* SECTION: CHECKOUT SHIPPING DATA FORM */}
        {currentSection === 'checkout' && (
          <div className="flex-grow flex flex-col gap-6 py-4 animate-fadeIn">
            <h1 className="text-3xl font-bold text-wood-brown border-b border-inventory-gray pb-2 flex items-center gap-2">
              <Truck className="w-7 h-7" /> Datos de Envío
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form card */}
              <div className="lg:col-span-8 bg-surface rounded-2xl border border-inventory-gray p-6 shadow-xs">
                <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-6" noValidate>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Full Name */}
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label htmlFor="fullName" className="text-sm font-semibold text-on-surface">Nombre Completo <span className="text-red-600">*</span></label>
                      <input 
                        type="text" 
                        id="fullName"
                        placeholder="Ej: Juan Pérez González"
                        value={formValues.fullName}
                        onChange={(e) => setFormValues({...formValues, fullName: e.target.value})}
                        className={`p-3 bg-background border rounded-lg focus:outline-none focus:ring-1 ${errors.fullName ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                        aria-describedby={errors.fullName ? 'error-fullName' : undefined}
                      />
                      {errors.fullName && (
                        <p id="error-fullName" className="text-xs text-red-600 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.fullName}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1">
                      <label htmlFor="email" className="text-sm font-semibold text-on-surface">Correo Electrónico <span className="text-red-600">*</span></label>
                      <input 
                        type="email" 
                        id="email"
                        placeholder="ejemplo@muebles.com"
                        value={formValues.email}
                        onChange={(e) => setFormValues({...formValues, email: e.target.value})}
                        className={`p-3 bg-background border rounded-lg focus:outline-none focus:ring-1 ${errors.email ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                        aria-describedby={errors.email ? 'error-email' : undefined}
                      />
                      {errors.email && (
                        <p id="error-email" className="text-xs text-red-600 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.email}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div className="flex flex-col gap-1">
                      <label htmlFor="phone" className="text-sm font-semibold text-on-surface">Teléfono de Contacto <span className="text-red-600">*</span></label>
                      <div className="flex">
                        <span className="bg-surface-variant border border-r-0 border-inventory-gray rounded-l-lg p-3 text-sm select-none font-mono text-on-surface-variant">+56</span>
                        <input 
                          type="tel" 
                          id="phone"
                          placeholder="9 1234 5678"
                          value={formValues.phone}
                          onChange={(e) => setFormValues({...formValues, phone: e.target.value})}
                          className={`w-full p-3 bg-background border rounded-r-lg focus:outline-none focus:ring-1 ${errors.phone ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                          aria-describedby={errors.phone ? 'error-phone' : undefined}
                        />
                      </div>
                      {errors.phone && (
                        <p id="error-phone" className="text-xs text-red-600 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.phone}
                        </p>
                      )}
                    </div>

                    {/* Region */}
                    <div className="flex flex-col gap-1">
                      <label htmlFor="region" className="text-sm font-semibold text-on-surface">Región</label>
                      <select 
                        id="region"
                        value={formValues.region}
                        onChange={(e) => setFormValues({...formValues, region: e.target.value})}
                        className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown cursor-pointer"
                      >
                        <option value="rm">Región Metropolitana</option>
                        <option value="v">Valparaíso</option>
                        <option value="viii">Biobío</option>
                      </select>
                    </div>

                    {/* Commune */}
                    <div className="flex flex-col gap-1">
                      <label htmlFor="commune" className="text-sm font-semibold text-on-surface">Comuna <span className="text-red-600">*</span></label>
                      <select 
                        id="commune"
                        value={formValues.commune}
                        onChange={(e) => setFormValues({...formValues, commune: e.target.value})}
                        className={`p-3 bg-background border rounded-lg focus:outline-none focus:ring-1 ${errors.commune ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                        aria-describedby={errors.commune ? 'error-commune' : undefined}
                      >
                        <option value="">Seleccione su comuna</option>
                        <option value="Santiago Centro">Santiago Centro</option>
                        <option value="Providencia">Providencia</option>
                        <option value="Las Condes">Las Condes</option>
                        <option value="Ñuñoa">Ñuñoa</option>
                      </select>
                      {errors.commune && (
                        <p id="error-commune" className="text-xs text-red-600 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.commune}
                        </p>
                      )}
                    </div>

                    {/* Address */}
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label htmlFor="address" className="text-sm font-semibold text-on-surface">Dirección (Calle, Número, Depto) <span className="text-red-600">*</span></label>
                      <input 
                        type="text" 
                        id="address"
                        placeholder="Ej: Av. Providencia 1234, Depto 501"
                        value={formValues.address}
                        onChange={(e) => setFormValues({...formValues, address: e.target.value})}
                        className={`p-3 bg-background border rounded-lg focus:outline-none focus:ring-1 ${errors.address ? 'border-red-600 focus:ring-red-600' : 'border-inventory-gray focus:ring-wood-brown'}`}
                        aria-describedby={errors.address ? 'error-address' : undefined}
                      />
                      {errors.address && (
                        <p id="error-address" className="text-xs text-red-600 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {errors.address}
                        </p>
                      )}
                    </div>

                    {/* Extra notes */}
                    <div className="flex flex-col gap-1 md:col-span-2 text-on-surface">
                      <label htmlFor="notes" className="text-sm font-semibold text-on-surface">Notas Adicionales (Opcional)</label>
                      <textarea 
                        id="notes"
                        placeholder="Indicaciones para llegar, horario de recepción preferido..."
                        rows={3}
                        value={formValues.notes}
                        onChange={(e) => setFormValues({...formValues, notes: e.target.value})}
                        className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown resize-none"
                      />
                    </div>

                  </div>

                  <div className="flex items-center justify-between border-t border-inventory-gray pt-6 mt-2">
                    <button 
                      type="button" 
                      onClick={() => setCurrentSection('cart')}
                      className="px-5 py-3 border border-outline text-wood-brown font-semibold rounded-lg hover:bg-surface-variant transition-colors cursor-pointer flex items-center gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" /> Volver al Carro
                    </button>
                    <button 
                      type="submit"
                      className="px-6 py-3 bg-wood-brown text-white font-bold rounded-lg hover:bg-wood-brown/95 shadow transition-colors flex items-center gap-2 cursor-pointer select-none"
                    >
                      Continuar al Pago Seguro <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              </div>

              {/* Order review sidebar */}
              <aside className="lg:col-span-4 bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-4">
                <h2 className="font-bold text-lg text-wood-brown border-b border-inventory-gray pb-2">Artículos</h2>
                <div className="flex flex-col gap-3 max-h-56 overflow-y-auto">
                  {cart.map(it => (
                    <div key={it.product.id} className="flex gap-2 text-xs">
                      <img alt={it.product.name} src={it.product.image} className="w-10 h-10 object-cover rounded border" />
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-on-surface truncate">{it.product.name}</p>
                        <p className="text-on-surface-variant font-mono">{it.quantity} x {fmtCLP(it.product.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-inventory-gray pt-4 flex justify-between items-center text-sm">
                  <span className="font-bold">Total a Pagar:</span>
                  <span className="font-bold text-xl text-wood-brown">{fmtCLP(getSubtotal())}</span>
                </div>
              </aside>
            </div>
          </div>
        )}

        {/* SECTION: SECURE PAYMENT GATEWAY SIMULATION */}
        {currentSection === 'payment' && (
          <div className="flex-grow flex flex-col gap-6 py-4 animate-fadeIn">
            <h1 className="text-3xl font-bold text-wood-brown border-b border-inventory-gray pb-2 flex items-center gap-2">
              <Lock className="w-7 h-7 text-green-700" /> Pasarela de Pago Seguro 256-bit
            </h1>

            {isProcessing ? (
              <div className="flex-grow flex flex-col items-center justify-center py-20 bg-surface rounded-2xl border border-inventory-gray gap-4">
                <div className="w-12 h-12 border-4 border-wood-brown/20 border-t-wood-brown rounded-full animate-spin"></div>
                <p className="font-bold text-wood-brown">Conectando de forma segura con la red transaccional...</p>
                <p className="text-xs text-on-surface-variant font-mono">Por favor, no cierre la pestaña ni refresque el sistema.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Form column */}
                <div className="lg:col-span-8 bg-surface border border-inventory-gray rounded-2xl p-6 shadow-xs">
                  <h2 className="font-bold text-lg mb-6">Seleccione su método de pago</h2>
                  
                  {/* Payment methods button select */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <button 
                      onClick={() => setPaymentMethod('credit')}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        paymentMethod === 'credit' 
                          ? 'border-wood-brown bg-wood-brown/5 text-wood-brown font-bold' 
                          : 'border-inventory-gray hover:bg-surface-variant text-on-surface-variant'
                      }`}
                    >
                      <CreditCard className="w-6 h-6 mb-2" />
                      <span className="text-xs">Uso Crédito</span>
                    </button>

                    <button 
                      onClick={() => setPaymentMethod('debit')}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        paymentMethod === 'debit' 
                          ? 'border-wood-brown bg-wood-brown/5 text-wood-brown font-bold' 
                          : 'border-inventory-gray hover:bg-surface-variant text-on-surface-variant'
                      }`}
                    >
                      <Activity className="w-6 h-6 mb-2" />
                      <span className="text-xs">Uso Débito</span>
                    </button>

                    <button 
                      onClick={() => setPaymentMethod('transfer')}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all cursor-pointer ${
                        paymentMethod === 'transfer' 
                          ? 'border-wood-brown bg-wood-brown/5 text-wood-brown font-bold' 
                          : 'border-inventory-gray hover:bg-surface-variant text-on-surface-variant'
                      }`}
                    >
                      <ShoppingCart className="w-6 h-6 mb-2" />
                      <span className="text-xs">Transferencia</span>
                    </button>
                  </div>

                  {/* Form fields based on selected method */}
                  {paymentMethod !== 'transfer' ? (
                    <div className="flex flex-col gap-4">
                      {paymentError && (
                        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-center gap-2">
                          <AlertCircle className="w-4 h-4" />
                          <span>{paymentError}</span>
                        </div>
                      )}

                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-mono font-bold text-on-surface-variant uppercase">Número de Tarjeta</label>
                        <input 
                          type="text"
                          placeholder="0000 0000 0000 0000"
                          maxLength={19}
                          value={cardDetails.number}
                          onChange={(e) => setCardDetails({...cardDetails, number: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim()})}
                          className="p-3 bg-background border border-inventory-gray rounded-lg font-mono tracking-widest focus:outline-none focus:ring-1 focus:ring-wood-brown"
                          aria-label="Número de tarjeta de crédito"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-mono font-bold text-on-surface-variant uppercase">Vencimiento (MM/AA)</label>
                          <input 
                            type="text"
                            placeholder="12/26"
                            maxLength={5}
                            value={cardDetails.expiry}
                            onChange={(e) => setCardDetails({...cardDetails, expiry: e.target.value})}
                            className="p-3 bg-background border border-inventory-gray rounded-lg font-mono tracking-wider text-center focus:outline-none focus:ring-1 focus:ring-wood-brown"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-xs font-mono font-bold text-on-surface-variant uppercase">CVV (3 dígitos)</label>
                          <input 
                            type="password"
                            placeholder="***"
                            maxLength={3}
                            value={cardDetails.cvv}
                            onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value.replace(/\D/g, '')})}
                            className="p-3 bg-background border border-inventory-gray rounded-lg font-mono tracking-wider text-center focus:outline-none focus:ring-1 focus:ring-wood-brown"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-mono font-bold text-on-surface-variant uppercase">Nombre del Titular</label>
                        <input 
                          type="text"
                          placeholder="Ej: Juan Pérez"
                          value={cardDetails.holder}
                          onChange={(e) => setCardDetails({...cardDetails, holder: e.target.value})}
                          className="p-3 bg-background border border-inventory-gray rounded-lg focus:outline-none focus:ring-1 focus:ring-wood-brown uppercase"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-surface-container-low rounded-xl border border-inventory-gray text-sm flex flex-col gap-3 text-on-surface leading-relaxed font-mono">
                      <p className="font-bold text-wood-brown uppercase">Datos de Transferencia Bancaria Directa</p>
                      <div className="border-t border-inventory-gray pt-2 flex flex-col gap-1">
                        <p><strong>Banco:</strong> Banco de Chile</p>
                        <p><strong>Tipo Cuenta:</strong> Cuenta Corriente</p>
                        <p><strong>Destinatario:</strong> Mueblería Troncoso SpA</p>
                        <p><strong>RUT:</strong> 76.842.112-9</p>
                        <p><strong>Número de Cuenta:</strong> 123-45678-00</p>
                        <p><strong>Correo Comprobante:</strong> pagos@mueblestroncoso.cl</p>
                      </div>
                      <p className="text-xs text-on-surface-variant italic border-t border-inventory-gray pt-2">
                        *El procesamiento y envío de su mueble se iniciará inmediatamente al recibir la validación de la transferencia en nuestro correo corporativo.
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-inventory-gray pt-6 mt-6">
                    <button 
                      onClick={() => setCurrentSection('checkout')}
                      className="px-4 py-2 border border-outline text-wood-brown font-semibold rounded-lg hover:bg-surface-variant transition-colors cursor-pointer flex items-center gap-1 text-sm"
                    >
                      <ArrowLeft className="w-4 h-4" /> Corregir Dirección
                    </button>
                    <button 
                      onClick={handlePayment}
                      className="px-6 py-3 bg-green-700 hover:bg-green-800 text-white font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2 cursor-pointer select-none"
                    >
                      <Lock className="w-4 h-4" /> Pagar {fmtCLP(getSubtotal())} de Forma Segura
                    </button>
                  </div>
                </div>

                {/* Right side check info */}
                <aside className="lg:col-span-4 flex flex-col gap-6">
                  <div className="bg-surface rounded-xl border border-inventory-gray p-6 shadow-xs flex flex-col gap-3 font-mono text-sm leading-relaxed">
                    <h3 className="font-bold text-wood-brown uppercase">Datos de Despacho</h3>
                    <p className="text-xs text-on-surface pb-2 border-b border-inventory-gray">
                      Enviando a: <strong className="text-wood-brown">{formValues.fullName}</strong>
                      <br />Dirección: {formValues.address}, {formValues.commune}
                    </p>
                    <div className="flex justify-between font-bold text-on-surface">
                      <span>Monto total:</span>
                      <span className="text-wood-brown">{fmtCLP(getSubtotal())}</span>
                    </div>
                  </div>
                </aside>
              </div>
            )}
          </div>
        )}

        {/* SECTION: ORDER DONE & CONFIRMATION */}
        {currentSection === 'done' && (
          <div className="flex-grow flex items-center justify-center py-12 animate-fadeIn uppercase-none">
            <div className="max-w-2xl w-full bg-surface border border-inventory-gray rounded-2xl shadow-md p-6 md:p-10 flex flex-col items-center text-center gap-6">
              
              <div className="w-16 h-16 rounded-full bg-green-50 text-green-700 flex items-center justify-center">
                <CheckCircle className="w-12 h-12" />
              </div>

              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-extrabold text-wood-brown tracking-tight">¡Pedido Confirmado!</h1>
                <p className="text-on-surface-variant max-w-md">
                  Gracias por tu confianza. Hemos comenzado a procesar tu orden con la precisión y calidad artesanal que nos caracteriza.
                </p>
              </div>

              {/* Bento ordered card details */}
              <div className="w-full bg-background border border-inventory-gray rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                <div className="sm:border-r sm:border-inventory-gray sm:pr-4 flex flex-col gap-1">
                  <span className="text-xs font-mono text-on-surface-variant uppercase flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Número de Orden
                  </span>
                  <span className="bg-surface-variant font-mono font-bold text-wood-brown px-2 py-1 rounded text-sm w-fit mt-1">
                    {confirmedOrderId}
                  </span>
                </div>

                <div className="flex flex-col gap-1 pl-0 sm:pl-2">
                  <span className="text-xs font-mono text-on-surface-variant uppercase flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5" /> Entrega Estimada
                  </span>
                  <span className="font-bold text-on-surface text-sm mt-1">
                    Hoy mismo, en camino (15-20 min)
                  </span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="w-full flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <button 
                  onClick={() => goToTracking(confirmedOrderId)}
                  className="bg-wood-brown hover:bg-primary text-white font-semibold py-3.5 px-6 rounded-lg transition-all active:scale-95 cursor-pointer shadow-sm flex items-center justify-center gap-2"
                >
                  <Activity className="w-4 h-4" /> Ir al Seguimiento en Vivo
                </button>
                <button 
                  onClick={() => {
                    setCart([]);
                    setCurrentSection('home');
                  }}
                  className="bg-transparent border border-inventory-gray hover:bg-surface-variant text-wood-brown font-semibold py-3.5 px-6 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  Volver al Inicio
                </button>
              </div>

              <p className="text-xs text-gray-400 font-mono italic">
                Se ha enviado una copia del comprobante de venta electrónica a {formValues.email || "su correo registrado"}.
              </p>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
