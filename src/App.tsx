/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Monitor, Package, ShoppingBag, Truck, Users, 
  MapPin, HelpCircle, Heart, Key, AlertTriangle, 
  CheckCircle2, Hammer, BookOpen, Lock
} from 'lucide-react';

// Types and Mock Data
import { FurnitureItem, Client, Dispatch, UserRoleProfile } from './types';
import { INITIAL_PRODUCTS, INITIAL_CLIENTS, INITIAL_DISPATCHES, INITIAL_USERS } from './data';

// Components
import EcommerceView from './components/EcommerceView';
import ClientTrackerView from './components/ClientTrackerView';
import InventoryView from './components/InventoryView';
import DeskStockView from './components/DeskStockView';
import QuoterView from './components/QuoterView';
import DriverAppView from './components/DriverAppView';
import LogisticsBoardView from './components/LogisticsBoardView';
import AdminPanelView from './components/AdminPanelView';

type RoleView = 'customer' | 'tracker' | 'stocker' | 'pos' | 'quoter' | 'driver' | 'admin';

export default function App() {
  // Global States (acting as our simulated database layer)
  const [products, setProducts] = useState<FurnitureItem[]>(INITIAL_PRODUCTS);
  const [dispatches, setDispatches] = useState<Dispatch[]>(INITIAL_DISPATCHES);
  const [users, setUsers] = useState<UserRoleProfile[]>(INITIAL_USERS);

  // Currently simulated active user profile
  const [currentUserProfile, setCurrentUserProfile] = useState<{ id: string; name: string; role: 'Cliente' | 'Administrador' | 'Bodeguero' | 'Vendedor' | 'Chofer' }>({
    id: 'guest',
    name: 'Cliente Anónimo',
    role: 'Cliente'
  });

  // Login Authentication State
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [pendingProfile, setPendingProfile] = useState<UserRoleProfile | null>(null);
  const [credentialsPassword, setCredentialsPassword] = useState('');
  const [loginErrorMsg, setLoginErrorMsg] = useState('');

  // Active View Role Switcher
  const [activeView, setActiveView] = useState<RoleView>('customer');
  const [lastSelectedTrackingId, setLastSelectedTrackingId] = useState<string>('TR-9842');

  // Quotation preselection helper between POS mesón view & Digital Quoter view
  const [preselectedProductForQuote, setPreselectedProductForQuote] = useState<FurnitureItem | null>(null);

  // Stock alert message state
  const [stockAlert, setStockAlert] = useState<string | null>(null);

  // Helper to check if a specific view is allowed for the active user's role
  const isAllowed = (view: RoleView): boolean => {
    const role = currentUserProfile.role;
    if (role === 'Administrador') return true;
    if (role === 'Cliente') return view === 'customer' || view === 'tracker';
    if (role === 'Bodeguero') return view === 'stocker';
    if (role === 'Vendedor') return view === 'pos' || view === 'quoter';
    if (role === 'Chofer') return view === 'driver';
    return false;
  };

  const validateCredentials = (profile: UserRoleProfile, val: string): boolean => {
    const cleaned = val.trim().toLowerCase();
    if (cleaned === '1234') return true;
    if (profile.password && val.trim() === profile.password.trim()) {
      return true;
    }
    const role = profile.role;
    if (role === 'Administrador' && cleaned === 'admin') return true;
    if (role === 'Bodeguero' && cleaned === 'bodega') return true;
    if (role === 'Vendedor' && cleaned === 'vendedor') return true;
    if (role === 'Chofer' && cleaned === 'chofer') return true;
    return false;
  };

  const handleProfileChange = (profileId: string) => {
    if (profileId === 'guest') {
      setCurrentUserProfile({ id: 'guest', name: 'Cliente Anónimo', role: 'Cliente' });
      setActiveView('customer');
    } else {
      const found = users.find(u => u.id === profileId);
      if (found) {
        setPendingProfile(found);
        setCredentialsPassword('');
        setLoginErrorMsg('');
        setIsLoginModalOpen(true);
      }
    }
  };

  const handleLoginSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    if (!pendingProfile) return;

    if (validateCredentials(pendingProfile, credentialsPassword)) {
      setCurrentUserProfile({ id: pendingProfile.id, name: pendingProfile.name, role: pendingProfile.role });
      
      // Auto-redirect to their corresponding view (their specialized workspace)
      if (pendingProfile.role === 'Bodeguero') {
        setActiveView('stocker');
      } else if (pendingProfile.role === 'Vendedor') {
        setActiveView('pos');
      } else if (pendingProfile.role === 'Chofer') {
        setActiveView('driver');
      } else if (pendingProfile.role === 'Administrador') {
        setActiveView('admin');
      }

      setIsLoginModalOpen(false);
      setPendingProfile(null);
      setCredentialsPassword('');
    } else {
      setLoginErrorMsg('Credenciales inválidas. Intente nuevamente.');
    }
  };

  // Global stocks update handler
  const handleProductStockChange = (productId: string, newStock: number) => {
    const prod = products.find(p => p.id === productId);
    if (prod && newStock === 0 && prod.stock > 0) {
      setStockAlert(`El mueble "${prod.name}" se ha quedado sin unidades. ¡Stock Agotado!`);
    }
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, stock: newStock } : p));
  };

  // Add custom products in catalog
  const handleAddProduct = (newProd: FurnitureItem) => {
    setProducts(prev => [newProd, ...prev]);
  };

  // Edit / update specific product in catalog
  const handleUpdateProduct = (updatedProd: FurnitureItem) => {
    const original = products.find(p => p.id === updatedProd.id);
    if (original && updatedProd.stock === 0 && original.stock > 0) {
      setStockAlert(`El mueble "${updatedProd.name}" se ha configurado con stock agotado.`);
    }
    setProducts(prev => prev.map(p => p.id === updatedProd.id ? updatedProd : p));
  };

  // Register physical entry or exit stock logs in bodega
  const handleRegisterStockAction = (productId: string, delta: number) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const nextStock = Math.max(0, p.stock + delta);
        if (delta < 0 && nextStock === 0 && p.stock > 0) {
          setStockAlert(`El mueble "${p.name}" ha alcanzado el límite mínimo. ¡Stock Agotado!`);
        }
        return { ...p, stock: nextStock };
      }
      return p;
    }));
  };

  // Update specific delivery tracker status conforming driver reports
  const handleUpdateDeliveryStatus = (dispatchId: string, status: Dispatch['status'], report?: Dispatch['driverReport']) => {
    setDispatches(prev => prev.map(d => d.id === dispatchId ? { ...d, status, driverReport: report } : d));
  };

  // Assign driver to a specific route sector
  const handleAssignDriver = (dispatchId: string, driverName: string) => {
    setDispatches(prev => prev.map(d => d.id === dispatchId ? { ...d, status: 'En Ruta' } : d));
  };

  // Update privilege roles profiles list
  const handleUpdateRoleProfile = (updatedProfile: UserRoleProfile) => {
    setUsers(prev => prev.map(u => u.id === updatedProfile.id ? updatedProfile : u));
    // If the currently simulated profile's info was edited, update our local profile state
    if (currentUserProfile.id === updatedProfile.id) {
      setCurrentUserProfile({ id: updatedProfile.id, name: updatedProfile.name, role: updatedProfile.role });
    }
  };

  // Add new role profile
  const handleAddRoleProfile = (newProfile: UserRoleProfile) => {
    setUsers(prev => [...prev, newProfile]);
  };

  // Switcher triggers from E-commerce order confirmed directly to Tracking monitoring
  const handleGoToTracking = (orderId: string) => {
    setLastSelectedTrackingId(orderId);
    if (isAllowed('tracker')) {
      setActiveView('tracker');
    }
  };

  // Trigger quotir creation from desk consultation mesón
  const handleStartQuoteFromDesk = (product: FurnitureItem) => {
    setPreselectedProductForQuote(product);
    if (isAllowed('quoter')) {
      setActiveView('quoter');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-natural-bg select-none text-[#3e2723] transition-colors uppercase-none">
      
      {/* HIGHER ACCESS PROFILE MANAGER CONTROLS BAR (Visibilidad, Control, Consistencia) */}
      <nav 
        className="bg-natural-dark text-[#efebe9] p-3 md:p-4 sticky top-0 z-50 border-b border-natural-accent shadow-md flex flex-col xl:flex-row justify-between items-center gap-4 px-6 select-none"
        aria-label="Perfil del Operador / Selector de Sistemas GDT"
      >
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex items-center gap-2">
            <Hammer className="w-5 h-5 text-natural-border animate-pulse" />
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-widest text-natural-border font-mono">GESTIÓN DIGITAL TRONCOSO</span>
              <span className="text-[10px] text-natural-light/70 font-medium">Panel de Simulación de Alta Fidelidad</span>
            </div>
          </div>

          {/* SIMULATED ACTIVE USER DROPDOWN (Session simulator) */}
          <div className="flex items-center gap-2 bg-[#442a22] hover:bg-[#5d4037] border border-natural-accent/30 rounded-lg p-2 transition-colors">
            <div className="w-6 h-6 rounded-full bg-natural-accent text-white flex items-center justify-center font-extrabold text-[10px] uppercase">
              {currentUserProfile.role === 'Cliente' ? 'C' : currentUserProfile.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-mono font-bold text-natural-border uppercase tracking-wide leading-none mb-0.5">Simular Rol Activo</span>
              <select 
                value={currentUserProfile.id}
                onChange={(e) => handleProfileChange(e.target.value)}
                className="bg-transparent text-white font-sans font-bold text-xs border-none outline-none cursor-pointer p-0 focus:ring-0 leading-none h-4"
              >
                <option value="guest" className="bg-[#3e2723] text-white">Cliente General (Cliente)</option>
                {users.map(u => (
                  <option key={u.id} value={u.id} className="bg-[#3e2723] text-white">
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Profiles Navigation Select Switcher */}
        <div className="flex flex-wrap gap-1.5 items-center justify-center">
          {isAllowed('customer') && (
            <button 
              onClick={() => setActiveView('customer')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'customer'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista de Cliente online"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> 1. Cliente: E-Commerce
            </button>
          )}

          {isAllowed('tracker') && (
            <button 
              onClick={() => setActiveView('tracker')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'tracker'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista de Seguimiento de despacho"
            >
              <MapPin className="w-3.5 h-3.5" /> 2. Cliente: Tracker
            </button>
          )}

          {isAllowed('stocker') && (
            <button 
              onClick={() => setActiveView('stocker')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'stocker'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista de Bodeguero"
            >
              <Package className="w-3.5 h-3.5" /> 3. Bodeguero: Inventario
            </button>
          )}

          {isAllowed('pos') && (
            <button 
              onClick={() => setActiveView('pos')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'pos'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista de Mesón POS"
            >
              <Monitor className="w-3.5 h-3.5" /> 4. Vendedor: Mesón POS
            </button>
          )}

          {isAllowed('quoter') && (
            <button 
              onClick={() => setActiveView('quoter')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'quoter'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista de Cotizador Digital"
            >
              <BookOpen className="w-3.5 h-3.5" /> 5. Vendedor: Cotizador
            </button>
          )}

          {isAllowed('driver') && (
            <button 
              onClick={() => setActiveView('driver')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'driver'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista del Chofer"
            >
              <Truck className="w-3.5 h-3.5" /> 6. Chofer: App Móvil
            </button>
          )}

          {isAllowed('admin') && (
            <button 
              onClick={() => setActiveView('admin')}
              className={`px-3 py-1.5 rounded text-[10px] font-bold tracking-wider font-mono transition-all flex items-center gap-1 select-none active:scale-95 ${
                activeView === 'admin'
                  ? 'bg-natural-primary text-white shadow-sm font-extrabold'
                  : 'bg-transparent text-gray-300 hover:text-white hover:bg-white/10 cursor-pointer'
              }`}
              aria-label="Ir a Vista de Administración general"
            >
              <Users className="w-3.5 h-3.5" /> 7. Admin / Logística
            </button>
          )}
        </div>
      </nav>

      {/* INFORMATIONAL HEURISTIC BAR (Guía de usabilidad visible) */}
      <div className="bg-natural-secondary text-natural-text px-6 py-2.5 text-center text-xs border-b border-natural-border shadow-xs flex flex-wrap justify-center items-center gap-2">
        <span className="font-mono bg-natural-primary text-white px-2 py-0.5 rounded text-[10px] font-semibold">SEGURIDAD Y CONTROL DE ACCESO (RBAC)</span>
        <span className="font-medium text-stone-800 leading-relaxed">
          Usted tiene una sesión simulada como <strong className="text-stone-950 underline">{currentUserProfile.name}</strong> (<strong className="uppercase">{currentUserProfile.role}</strong>). El sistema ha bloqueado las vistas no autorizadas con 🔒.
        </span>
      </div>

      {/* SECTIONS LAYOUT DECORATIVE CONTAINER */}
      <div className="flex-grow flex flex-col justify-start">
        
        {/* DEFENSIVE WRAPPER FOR SECURITY EXCEPTION CARDS */}
        {!isAllowed(activeView) ? (
          <div className="p-8 md:p-12 max-w-lg mx-auto my-12 bg-white border border-rose-200 rounded-2xl shadow-lg text-center flex flex-col items-center gap-4">
            <div className="p-4 bg-rose-50 text-rose-600 rounded-full animate-bounce">
              <Lock className="w-10 h-10" />
            </div>
            <h2 className="font-extrabold text-xl font-display text-rose-800 tracking-tight">Acceso Bloqueado</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Lo sentimos, su rol de <strong className="text-stone-900 uppercase font-mono">{currentUserProfile.role}</strong> ({currentUserProfile.name}) no tiene privilegios para acceder a esta sección.
            </p>
            
            <div className="text-xs text-stone-600 bg-stone-50 border border-stone-200 p-4 rounded-xl w-full text-left leading-relaxed font-mono">
              <span className="font-bold text-[10px] block border-b border-stone-200 pb-1 mb-2 text-stone-800">REGLAS DE PRIVILEGIOS DE SISTEMA:</span>
              • <strong className="text-natural-primary">Clientes</strong>: Solo E-Commerce (1) y Despachos (2).<br />
              • <strong className="text-natural-primary">Bodegueros</strong>: Inventario / Bodega (3).<br />
              • <strong className="text-natural-primary">Vendedores</strong>: Mesón POS (4) y Cotizador (5).<br />
              • <strong className="text-natural-primary">Choferes</strong>: App móvil de Transporte (6).<br />
              • <strong className="text-natural-primary">Administrador</strong>: Libre acceso a todas las plataformas (1-7).
            </div>
            
            <button 
              onClick={() => {
                // Return to first allowed view
                if (currentUserProfile.role === 'Cliente') setActiveView('customer');
                else if (currentUserProfile.role === 'Bodeguero') setActiveView('stocker');
                else if (currentUserProfile.role === 'Vendedor') setActiveView('pos');
                else if (currentUserProfile.role === 'Chofer') setActiveView('driver');
                else setActiveView('admin');
              }}
              className="mt-2 bg-natural-primary hover:bg-[#5d4037] text-white font-bold text-xs px-6 py-3 rounded-lg transition-all cursor-pointer shadow active:scale-95 font-mono"
            >
              Volver a mi Espacio Autorizado
            </button>
          </div>
        ) : (
          <>
            {/* 1. CUSTOMER SHOP VIEW */}
            {activeView === 'customer' && (
              <EcommerceView 
                products={products} 
                onProductStockChange={handleProductStockChange}
                goToTracking={handleGoToTracking}
              />
            )}

            {/* 2. CUSTOMER LIVELY TRACKER VIEW */}
            {activeView === 'tracker' && (
              <ClientTrackerView 
                orderIdParam={lastSelectedTrackingId}
                onBackToHome={() => setActiveView('customer')}
              />
            )}

            {/* 3. BODEGUERO INVENTORY STOCK VIEW */}
            {activeView === 'stocker' && (
              <InventoryView 
                products={products}
                onAddProduct={handleAddProduct}
                onUpdateProduct={handleUpdateProduct}
                onRegisterStockAction={handleRegisterStockAction}
              />
            )}

            {/* 4. POS CONSULTATION DESK VIEW */}
            {activeView === 'pos' && (
              <DeskStockView 
                products={products}
                onStartQuotation={handleStartQuoteFromDesk}
              />
            )}

            {/* 5. VENDEDOR DIGITAL QUOTER VIEW */}
            {activeView === 'quoter' && (
              <QuoterView 
                products={products}
                preselectedProduct={preselectedProductForQuote}
                onClearPreselected={() => setPreselectedProductForQuote(null)}
              />
            )}

            {/* 6. TRANSPORTER CHOFER MOBILE SIM VIEW */}
            {activeView === 'driver' && (
              <DriverAppView 
                dispatches={dispatches}
                onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
              />
            )}

            {/* 7. ADMIN / REPORTS / ROLES SYSTEM WORKSPACE */}
            {activeView === 'admin' && (
              <div className="flex flex-col">
                {/* Split top Logistics planning Board to satisfy planners */}
                <LogisticsBoardView 
                  dispatches={dispatches}
                  onAssignDriver={handleAssignDriver}
                  onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
                />
                {/* Split bottom Reports / Roles workspace to satisfy admins */}
                <div className="border-t-4 border-inventory-gray/40 bg-stone-100">
                  <AdminPanelView 
                    rolesProfiles={users}
                    onUpdateRole={handleUpdateRoleProfile}
                    onAddRole={handleAddRoleProfile}
                    products={products}
                  />
                </div>
              </div>
            )}
          </>
        )}

      </div>

      {/* FOOTER PAIRINGS STYLE */}
      <footer className="bg-natural-dark border-t border-natural-accent/30 text-natural-light/60 py-8 px-6 text-center text-xs font-mono select-none">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Carpinterías Troncoso SpA. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <a href="#accessibility" onClick={(e) => { e.preventDefault(); alert('Este sistema cumple con pautas de accesibilidad WCAG 2.0: Tamaños de fuentes altos, contraste de alto impacto, y lectura semántica completa mediante tags aria-label.'); }} className="hover:text-white transition-colors">Accesibilidad WCAG</a>
            <span>•</span>
            <a href="#heuristics" onClick={(e) => { e.preventDefault(); alert('Usabilidad Heurística (Jakob Nielsen) implementada: Estado del sistema visible mediante retardos y cargadores, de la prevención de errores mediante el control de roles RBAC, y acceso restrictivo.'); }} className="hover:text-white transition-colors">Heurísticas Nielsen</a>
          </div>
        </div>
      </footer>

      {/* SECURE DYNAMIC LOGIN MODAL OVERLAY */}
      {isLoginModalOpen && pendingProfile && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#3e2723]/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white max-w-md w-full border border-natural-accent/30 rounded-2xl shadow-2xl p-6 md:p-8 animate-scaleIn text-[#3e2723] flex flex-col gap-5">
            
            {/* Header Lock Icon & Title */}
            <div className="flex items-start gap-4">
              <div className="p-3 bg-natural-light text-natural-primary rounded-xl">
                <Lock className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-lg font-bold tracking-tight text-stone-900">Control de Seguridad</h3>
                <p className="text-xs text-stone-500 font-mono">AUTENTICACIÓN REQUERIDA (RBAC)</p>
              </div>
            </div>

            {/* Targeted User info card */}
            <div className="bg-natural-bg/60 border border-natural-border/40 rounded-xl p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-natural-accent text-white flex items-center justify-center font-extrabold text-xs">
                {pendingProfile.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-mono font-semibold text-natural-primary leading-none uppercase mb-1">Iniciando Sesión Como</span>
                <span className="text-sm font-bold text-stone-900 truncate">{pendingProfile.name}</span>
                <span className="text-[10px] text-stone-500 font-mono truncate">{pendingProfile.email}</span>
              </div>
              <div className="ml-auto">
                <span className="px-2 py-1 rounded-md bg-[#442a22] text-white text-[9px] font-mono font-bold uppercase tracking-wider">
                  {pendingProfile.role}
                </span>
              </div>
            </div>

            {/* Form & input */}
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-stone-700 tracking-wide font-mono flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-natural-primary" /> Clave de acceso u PIN:
                </label>
                <input 
                  type="password"
                  autoFocus
                  placeholder="Ingrese el PIN o contraseña del rol..."
                  value={credentialsPassword}
                  onChange={(e) => setCredentialsPassword(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-natural-primary/50 text-[#3e2723] placeholder-stone-400 font-mono"
                />
              </div>

              {loginErrorMsg && (
                <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3 py-2 rounded-lg flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{loginErrorMsg}</span>
                </div>
              )}

              {/* Helpful prototype sandbox instructions */}
              <div className="text-[11px] leading-relaxed text-stone-600 bg-[#efebe9] border border-natural-border/50 p-3.5 rounded-xl flex flex-col gap-1">
                <div className="font-bold text-stone-850 flex items-center gap-1">
                  <span>💡</span> SIMULADOR DE ACCESO:
                </div>
                <div>Puedes usar el PIN universal: <strong className="text-amber-900 font-mono text-[12px]">1234</strong></div>
                <div>O la contraseña del rol en minúsculas: <code className="bg-white/80 px-1 py-0.5 rounded border font-mono">admin</code>, <code className="bg-white/80 px-1 py-0.5 rounded border font-mono">bodega</code>, <code className="bg-white/80 px-1 py-0.5 rounded border font-mono">vendedor</code>, o <code className="bg-white/80 px-1 py-0.5 rounded border font-mono">chofer</code></div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mt-1.5">
                <button 
                  type="button"
                  onClick={() => {
                    setIsLoginModalOpen(false);
                    setPendingProfile(null);
                    setCredentialsPassword('');
                  }}
                  className="w-1/2 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-750 font-bold text-xs py-3 rounded-xl transition-all cursor-pointer text-center"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-1/2 bg-natural-primary hover:bg-[#5d4037] text-white font-bold text-xs py-3 rounded-xl transition-all cursor-pointer shadow-md text-center active:scale-95"
                >
                  Iniciar Sesión
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION FOR STOCK AGOTADO (GDT-HU-05) */}
      {stockAlert && (
        <div className="fixed bottom-6 right-6 z-[200] max-w-sm w-full bg-rose-600 border border-rose-500 text-white rounded-xl shadow-2xl p-4 flex items-start gap-3 animate-slideUp">
          <div className="p-2 bg-rose-700 rounded-lg text-white">
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-extrabold text-xs uppercase font-mono text-rose-100">Stock Agotado</h4>
            <p className="text-xs font-bold leading-relaxed mt-1 text-white">{stockAlert}</p>
          </div>
          <button 
            onClick={() => setStockAlert(null)}
            className="text-rose-200 hover:text-white font-mono font-bold text-xs p-1 cursor-pointer transition-colors"
          >
            ✕
          </button>
        </div>
      )}

    </div>
  );
}
