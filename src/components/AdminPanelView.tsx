/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BarChart, Users, Award, TrendingUp, DollarSign, ShieldAlert, 
  Trash2, Edit, CheckCircle2, UserPlus, RefreshCw, Loader,
  Calendar, TrendingDown, FileText, Check, Key, PlusCircle, ChevronRight, AlertTriangle, HelpCircle, BarChart3, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { UserRoleProfile, FurnitureItem } from '../types';

interface AdminPanelViewProps {
  rolesProfiles: UserRoleProfile[];
  onUpdateRole: (updated: UserRoleProfile) => void;
  onAddRole: (newProfile: UserRoleProfile) => void;
  products?: FurnitureItem[];
}

export default function AdminPanelView({ rolesProfiles, onUpdateRole, onAddRole, products }: AdminPanelViewProps) {
  const [activeTab, setActiveTab] = useState<'reports' | 'roles'>('reports');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Reporting states
  const [reportType, setReportType] = useState<'sales' | 'rotation' | 'delivery'>('sales');
  const [reportPeriod, setReportPeriod] = useState<'7days' | '30days' | 'currentMonth' | 'lastMonth'>('currentMonth');
  const [isGeneratingReport, setIsGeneratingReport] = useState<boolean>(false);
  const [hasGeneratedReport, setHasGeneratedReport] = useState<boolean>(false);
  const [generatedReportData, setGeneratedReportData] = useState<any>(null);

  // Form states for roles management
  const [editingUser, setEditingUser] = useState<UserRoleProfile | null>(null);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<'Administrador' | 'Bodeguero' | 'Vendedor' | 'Chofer'>('Vendedor');
  
  // New User Creation states
  const [createUserName, setCreateUserName] = useState<string>('');
  const [createUserEmail, setCreateUserEmail] = useState<string>('');
  const [createUserRole, setCreateUserRole] = useState<'Administrador' | 'Bodeguero' | 'Vendedor' | 'Chofer'>('Vendedor');
  const [createUserPassword, setCreateUserPassword] = useState<string>('');
  const [createUserError, setCreateUserError] = useState<string>('');
  const [createUserSuccess, setCreateUserSuccess] = useState<boolean>(false);

  const [validationError, setValidationError] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Currency format
  const fmtCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', minimumFractionDigits: 0 }).format(val);
  };

  // Helper function to build dynamic rotation data
  const getRotationData = (period: string) => {
    let factor = 1.0;
    if (period === '7days') factor = 0.28;
    else if (period === '30days') factor = 0.92;
    else if (period === 'lastMonth') factor = 1.22;

    const baseProducts = products || [];
    
    const calculated = baseProducts.map((p) => {
      let baseRot = 12;
      if (p.name.includes('Silla') || p.category.includes('Sillas')) baseRot = 24;
      else if (p.name.includes('Sofá') || p.category.includes('Sofás')) baseRot = 16;
      else if (p.name.includes('Mesa') || p.category.includes('Mesas')) baseRot = 14;
      else if (p.name.includes('Cama') || p.category.includes('Camas')) baseRot = 2;

      // Deterministic calculation based on sku value to feel authentic
      const codeValue = p.sku.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0);
      const skew = (codeValue % 7) - 3;
      const rotationUnits = Math.max(0, Math.round((baseRot + skew) * factor));
      const percentage = Math.min(100, Math.round((rotationUnits / (baseRot + 5 || 1)) * 100));

      return {
        ...p,
        rotationUnits,
        percentage
      };
    });

    const sorted = [...calculated].sort((a, b) => b.rotationUnits - a.rotationUnits);
    const mayorRotacion = sorted.slice(0, 3);
    const menorRotacion = sorted.filter(p => p.isActive !== false).reverse().slice(0, 3);

    return {
      mayorRotacion,
      menorRotacion,
      totalUnits: calculated.reduce((sum, item) => sum + item.rotationUnits, 0),
      avgRate: Math.round(calculated.reduce((sum, item) => sum + item.rotationUnits, 0) / (calculated.length || 1))
    };
  };

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingReport(true);
    setHasGeneratedReport(false);

    setTimeout(() => {
      setIsGeneratingReport(false);
      setHasGeneratedReport(true);
      if (reportType === 'rotation') {
        setGeneratedReportData(getRotationData(reportPeriod));
      }
    }, 1100);
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateUserError('');
    setCreateUserSuccess(false);

    if (!createUserName.trim() || !createUserEmail.trim() || !createUserPassword.trim()) {
      setCreateUserError('Todos los campos son requeridos para registrar un colaborador con contraseña.');
      return;
    }

    setIsSaving(true);
    setTimeout(() => {
      onAddRole({
        id: 'u-' + Date.now(),
        name: createUserName.trim(),
        email: createUserEmail.trim(),
        role: createUserRole,
        status: 'Activo',
        password: createUserPassword.trim()
      });
      setIsSaving(false);
      setCreateUserSuccess(true);
      setCreateUserName('');
      setCreateUserEmail('');
      setCreateUserPassword('');
      setCreateUserRole('Vendedor');
    }, 700);
  };

  const handleRefreshData = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 600);
  };

  const handleEditClick = (user: UserRoleProfile) => {
    setEditingUser(user);
    setNewUserName(user.name);
    setNewUserEmail(user.email);
    setNewUserRole(user.role);
    setValidationError('');
  };

  const handleSaveRoleProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      setValidationError('Nombre y Correo son requeridos.');
      return;
    }
    
    setIsSaving(true);
    // simulated delay Heurística 1
    setTimeout(() => {
      if (editingUser) {
        onUpdateRole({
          ...editingUser,
          name: newUserName,
          email: newUserEmail,
          role: newUserRole
        });
        setEditingUser(null);
      }
      setIsSaving(false);
      setValidationError('');
    }, 800);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6 font-sans text-on-surface animate-fadeIn">
      
      {/* Admin Panel Header navigation tabs */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-inventory-gray pb-4">
        <div>
          <h1 className="font-extrabold text-3xl tracking-tight text-wood-brown flex items-center gap-2">
            <Users className="w-8 h-8" /> Panel de Administración GDT
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">
            GDT-HU-04 / GDT-HU-08: Monitoreo financiero, reportes de rotación de stock y administración de usuarios.
          </p>
        </div>

        {/* Tab selector and refreher */}
        <div className="flex bg-surface-container border border-inventory-gray p-1.5 rounded-xl gap-1 shrink-0 select-none">
          <button 
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
              activeTab === 'reports' 
                ? 'bg-wood-brown text-white' 
                : 'text-on-surface-variant hover:text-wood-brown'
            }`}
          >
            Reportes & Ventas (HU-04)
          </button>
          <button 
            onClick={() => setActiveTab('roles')}
            className={`px-4 py-2 font-bold text-xs rounded-lg transition-all cursor-pointer ${
              activeTab === 'roles' 
                ? 'bg-wood-brown text-white' 
                : 'text-on-surface-variant hover:text-wood-brown'
            }`}
          >
            Gestión de Roles (HU-08)
          </button>
        </div>
      </div>

      {/* VIEW SECTION: REPORTS DASHBOARD (Image 7 Layout style) */}
      {activeTab === 'reports' && (
        <div className="flex flex-col gap-6 animate-fadeIn">
          
          {/* Top general statistics row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white border border-inventory-gray p-5 rounded-2xl shadow-xs">
              <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-wood-brown" /> Ventas de Mayo
              </span>
              <span className="block font-black text-2xl text-wood-brown mt-2">{fmtCLP(2450000)}</span>
              <span className="text-[10px] text-green-700 font-bold font-mono mt-2 block">↑ +14.2% vs. mes anterior</span>
            </div>

            <div className="bg-white border border-inventory-gray p-5 rounded-2xl shadow-xs">
              <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-[#ff7142]" /> Mueble Más Rentable
              </span>
              <span className="block font-black text-lg text-wood-brown mt-2 truncate">Sofá Chesterfield</span>
              <span className="text-[10px] text-on-surface-variant font-mono mt-2 block">Rotación: Alta (12 v.)</span>
            </div>

            <div className="bg-white border border-inventory-gray p-5 rounded-2xl shadow-xs">
              <span className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#ff9800]" /> Eficiencia de Despacho
              </span>
              <span className="block font-black text-2xl text-wood-brown mt-2">98.4% Conforme</span>
              <span className="text-[10px] text-on-surface-variant font-mono mt-2 block">Tiempo prom: 2.2 hrs</span>
            </div>

            <div className="bg-[#442a22] text-white p-5 rounded-2xl shadow-md relative overflow-hidden flex flex-col justify-between">
              <span className="text-[10px] font-mono font-bold text-[#ffdbd0] uppercase">Maderas Utilizadas Hoy</span>
              <span className="block font-black text-xl text-[#ffdea8] mt-2">Roble y Nogal</span>
              <span className="text-[9px] text-[#ffdbd0]/80 italic mt-2">Fabricación de alta densidad</span>
            </div>
          </div>

          {/* CONTROL CONSOLE FOR REPORT GENERATION */}
          <div className="bg-white border border-inventory-gray rounded-2xl p-6 shadow-sm flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="font-extrabold text-lg text-wood-brown flex items-center gap-2">
                  <FileText className="w-5 h-5 text-wood-brown" /> Consola de Generación de Reportes de Bodega & Catálogo (GDT-HU-04)
                </h2>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Seleccione el período y el apartado específico para procesar el stock físico e historial de salidas.
                </p>
              </div>
            </div>

            <form onSubmit={handleGenerateReport} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end border-t border-inventory-gray/60 pt-4">
              <div className="md:col-span-4 flex flex-col gap-1.5">
                <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                  <BarChart3 className="w-3.5 h-3.5 text-wood-brown" /> Apartado de Reporte
                </label>
                <select 
                  value={reportType}
                  onChange={(e) => {
                    setReportType(e.target.value as any);
                    setHasGeneratedReport(false);
                  }}
                  className="p-2.5 border border-inventory-gray bg-background rounded-lg text-xs font-bold cursor-pointer outline-none focus:border-wood-brown w-full"
                >
                  <option value="rotation">🔄 Rotación de Productos (Mayor y Menor)</option>
                  <option value="sales">💰 Rendimiento de Ventas & Financiero</option>
                  <option value="delivery">🚚 Eficiencia de Despachos & Logística</option>
                </select>
              </div>

              <div className="md:col-span-4 flex flex-col gap-1.5">
                <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-wood-brown" /> Período Seleccionado
                </label>
                <select 
                  value={reportPeriod}
                  onChange={(e) => {
                    setReportPeriod(e.target.value as any);
                    setHasGeneratedReport(false);
                  }}
                  className="p-2.5 border border-inventory-gray bg-background rounded-lg text-xs font-bold cursor-pointer outline-none focus:border-wood-brown w-full"
                >
                  <option value="currentMonth">Este mes (Junio 2026)</option>
                  <option value="lastMonth">Mes anterior (Mayo 2026)</option>
                  <option value="30days">Últimos 30 días</option>
                  <option value="7days">Últimos 7 días</option>
                </select>
              </div>

              <div className="md:col-span-4">
                <button 
                  type="submit"
                  disabled={isGeneratingReport}
                  className="w-full bg-wood-brown hover:bg-primary text-white font-bold text-xs p-3 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer uppercase transition-all select-none active:scale-[0.98] disabled:bg-stone-300 disabled:text-stone-500"
                >
                  {isGeneratingReport ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Procesando Auditoría...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Generar Reporte Analítico</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* DYNAMIC RESULTS RENDERED BASED ON CHOICE */}
            {hasGeneratedReport && reportType === 'rotation' && generatedReportData && (
              <div className="bg-stone-50 border border-inventory-gray/80 rounded-xl p-5 md:p-6 flex flex-col gap-6 animate-fadeIn">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-inventory-gray/60 pb-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-rose-800 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full uppercase">
                      Reporte Oficial de Rotación
                    </span>
                    <h3 className="font-extrabold text-lg text-wood-brown mt-2">
                      Análisis de Rotación de Catálogo • {reportPeriod === 'currentMonth' ? 'Junio 2026' : reportPeriod === 'lastMonth' ? 'Mayo 2026' : reportPeriod === '30days' ? 'Últimos 30 días' : 'Últimos 7 días'}
                    </h3>
                  </div>

                  <button 
                    type="button"
                    onClick={() => alert(`Reporte exportado exitosamente. Se ha descargado el archivo CarpinteriaTroncoso_Rotacion_${reportPeriod}.xlsx (Simulado)`)}
                    className="bg-white border border-stone-200 hover:bg-stone-100 text-stone-700 px-3 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                  >
                    📥 Descargar Excel (.xlsx)
                  </button>
                </div>

                {/* KPI metrics row inside rotation report */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white border border-stone-200 p-4 rounded-xl flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-green-50 text-green-700">
                      <TrendingUp className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-on-surface-variant block uppercase">Total Unidades Movidas</span>
                      <span className="font-bold text-lg text-wood-brown">{generatedReportData.totalUnits} un.</span>
                    </div>
                  </div>

                  <div className="bg-white border border-stone-200 p-4 rounded-xl flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-indigo-50 text-indigo-700">
                      <BarChart className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-on-surface-variant block uppercase">Rotación Promedio</span>
                      <span className="font-bold text-lg text-wood-brown">{generatedReportData.avgRate} un. / producto</span>
                    </div>
                  </div>

                  <div className="bg-white border border-stone-200 p-4 rounded-xl flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono text-on-surface-variant block uppercase">Efectividad de Catálogo</span>
                      <span className="font-bold text-lg text-wood-brown">94.8% Activo</span>
                    </div>
                  </div>
                </div>

                {/* Left/Right splitting for high vs low rotation */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* MAYOR ROTACION CARD (High Rotation) */}
                  <div className="bg-white border border-emerald-100 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
                    <h4 className="font-extrabold text-sm text-emerald-800 flex items-center gap-1 border-b border-emerald-50 pb-2">
                      <ArrowUpRight className="w-4 h-4 text-emerald-600" /> PRODUCTOS CON MAYOR ROTACIÓN (Alta Demanda)
                    </h4>

                    <div className="flex flex-col gap-4">
                      {generatedReportData.mayorRotacion.map((item: any, idx: number) => (
                        <div key={item.id} className="flex gap-3 items-center justify-between">
                          <div className="flex gap-3 items-center min-w-0">
                            <span className="font-bold text-sm text-stone-400 font-mono">#0{idx+1}</span>
                            <div className="w-10 h-10 rounded border border-stone-200 overflow-hidden shrink-0 bg-stone-50">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-mono text-[9px] font-bold text-stone-500 bg-stone-100 border px-1 rounded block w-max">{item.sku}</span>
                              <strong className="text-xs text-wood-brown truncate block mt-0.5">{item.name}</strong>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-mono block">
                              +{item.rotationUnits} mov.
                            </span>
                            <span className="text-[9px] text-stone-500 block mt-0.5">Stock actual: {item.stock}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* MENOR ROTACION CARD (Low Rotation) */}
                  <div className="bg-white border border-rose-100 rounded-xl p-5 flex flex-col gap-4 shadow-sm">
                    <h4 className="font-extrabold text-sm text-rose-800 flex items-center gap-1 border-b border-rose-50 pb-2">
                      <ArrowDownRight className="w-4 h-4 text-rose-600" /> PRODUCTOS CON MENOR ROTACIÓN (Stock Rezagado)
                    </h4>

                    <div className="flex flex-col gap-4">
                      {generatedReportData.menorRotacion.map((item: any, idx: number) => (
                        <div key={item.id} className="flex gap-3 items-center justify-between">
                          <div className="flex gap-3 items-center min-w-0">
                            <span className="font-bold text-sm text-stone-400 font-mono">#0{idx+1}</span>
                            <div className="w-10 h-10 rounded border border-stone-200 overflow-hidden shrink-0 bg-stone-50">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                              <span className="font-mono text-[9px] font-bold text-stone-500 bg-stone-100 border px-1 rounded block w-max">{item.sku}</span>
                              <strong className="text-xs text-wood-brown truncate block mt-0.5">{item.name}</strong>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded font-mono block">
                              {item.rotationUnits} mov.
                            </span>
                            <span className="text-[9px] text-stone-500 block mt-0.5">Stock actual: {item.stock}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Recommendation block */}
                <div className="bg-amber-50/75 border border-amber-200/60 p-4 rounded-xl text-xs text-amber-950 flex gap-3 items-start">
                  <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1">
                    <strong className="font-bold text-amber-900">Recomendación Estratégica del Sistema (GDT-HU-04):</strong>
                    <p className="leading-relaxed">
                      Se observa que las categorías de Sillas y Sillones poseen un flujo continuo de rotación física alta en la bodega central. Se sugiere programar compras preventivas de materia prima para evitar quiebres de stock. Para el stock de baja rotación identificado en Camas y Estanterías pesadas, se aconseja habilitar un descuento temporal para descongestionar el espacio útil en las ubicaciones de bodega.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {hasGeneratedReport && reportType === 'sales' && (
              <div className="bg-stone-50 border border-inventory-gray/80 rounded-xl p-6 text-center text-xs text-stone-600 flex flex-col items-center gap-2">
                <p className="font-bold text-wood-brown">💰 Reporte Financiero de Rendimiento de Ventas procesado con éxito.</p>
                <p>Total de Ingresos Facturados en el Período seleccionado: <span className="font-bold text-wood-brown text-sm">{fmtCLP(2450000)}</span></p>
              </div>
            )}

            {hasGeneratedReport && reportType === 'delivery' && (
              <div className="bg-stone-50 border border-inventory-gray/80 rounded-xl p-6 text-center text-xs text-stone-600 flex flex-col items-center gap-2">
                <p className="font-bold text-wood-brown">🚚 Reporte de Eficiencia de Despachos y Logística procesado.</p>
                <p>Nivel de satisfacción y conformidad del cliente: <span className="font-bold text-green-700 text-sm">98.4% Conforme</span> • Promedio de despacho: <span className="font-bold">2.2 Horas</span></p>
              </div>
            )}

            {!hasGeneratedReport && !isGeneratingReport && (
              <div className="bg-stone-50 border border-dashed border-stone-200 rounded-xl p-10 text-center flex flex-col items-center justify-center gap-2">
                <FileText className="w-10 h-10 text-stone-300 animate-pulse" />
                <h4 className="font-bold text-sm text-stone-700">Aún no se ha generado ningún reporte</h4>
                <p className="text-xs text-stone-500 max-w-sm leading-relaxed">
                  Defina el tipo de reporte y el período en los selectores superiores y haga clic en **Generar Reporte Analítico**.
                </p>
              </div>
            )}
          </div>

          {/* Bento Grid Split: Custom Charts & rotation table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Box: Custom SVG Vertical Bar Chart detailing Top Rotation categories */}
            <article className="lg:col-span-4 bg-white border border-inventory-gray rounded-2xl p-6 shadow-xs flex flex-col gap-4">
              <div>
                <h3 className="font-extrabold text-base text-wood-brown">Rotación de Stock por Categoría</h3>
                <p className="text-xs text-on-surface-variant mt-1">Comparando cantidad total de salidas físicas desde bodega en mayo.</p>
              </div>

              {/* Precise interactive Custom SVG Bar Chart */}
              <div className="h-60 w-full mt-4 flex items-end justify-between font-mono pb-2 border-b border-inventory-gray">
                
                {/* Bar 1: Sillas */}
                <div className="flex flex-col items-center gap-2 flex-1 group">
                  <div className="w-10 bg-wood-brown rounded-t-md hover:bg-wood-brown/90 transition-all cursor-pointer relative h-[180px] flex items-end justify-center">
                    <span className="absolute -top-6 text-[10px] font-bold text-wood-brown">180 u.</span>
                  </div>
                  <span className="text-[9px] font-bold text-on-surface-variant transform rotate-12 mt-1 shrink-0">Sillas</span>
                </div>

                {/* Bar 2: Comedor */}
                <div className="flex flex-col items-center gap-2 flex-1 group">
                  <div className="w-10 bg-wood-brown/85 rounded-t-md hover:bg-wood-brown/90 transition-all cursor-pointer relative h-[120px] flex items-end justify-center">
                    <span className="absolute -top-6 text-[10px] font-bold text-wood-brown">120 u.</span>
                  </div>
                  <span className="text-[9px] font-bold text-on-surface-variant transform rotate-12 mt-1 shrink-0">Mesas</span>
                </div>

                {/* Bar 3: Camas */}
                <div className="flex flex-col items-center gap-2 flex-1 group">
                  <div className="w-10 bg-[#c19a83] rounded-t-md hover:bg-wood-brown transition-all cursor-pointer relative h-[65px] flex items-end justify-center">
                    <span className="absolute -top-6 text-[10px] font-bold text-wood-brown">65 u.</span>
                  </div>
                  <span className="text-[9px] font-bold text-on-surface-variant transform rotate-12 mt-1 shrink-0">Camas</span>
                </div>

                {/* Bar 4: Estantes */}
                <div className="flex flex-col items-center gap-2 flex-1 group">
                  <div className="w-10 bg-[#e5d4cb] rounded-t-md hover:bg-wood-brown transition-all cursor-pointer relative h-[35px] flex items-end justify-center">
                    <span className="absolute -top-6 text-[10px] font-bold text-wood-brown">35 u.</span>
                  </div>
                  <span className="text-[9px] font-bold text-on-surface-variant transform rotate-12 mt-1 shrink-0">Estantes</span>
                </div>

              </div>
              
              <div className="flex justify-between items-center text-[10px] font-mono text-on-surface-variant">
                <span>Categoría más rápida: **Sillas**</span>
                <span>Actualizado: Hace 5m</span>
              </div>
            </article>

            {/* Right Box: Rotation log table list */}
            <article className="lg:col-span-8 bg-white border border-inventory-gray rounded-2xl p-6 shadow-xs flex flex-col gap-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-extrabold text-base text-wood-brown">Log de Rotación de Muebles</h3>
                  <p className="text-xs text-on-surface-variant mt-1">Auditoría física de entradas y salidas del catálogo durante la semana.</p>
                </div>
                
                <button 
                  onClick={handleRefreshData}
                  className="bg-background border hover:bg-surface-variant text-on-surface-variant px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 select-none"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Actualizar Logs</span>
                </button>
              </div>

              {/* Table of logs */}
              <div className="overflow-x-auto border border-inventory-gray rounded-lg">
                <table className="w-full text-left border-collapse text-xs font-sans">
                  <thead className="bg-wood-brown text-white font-mono uppercase tracking-wider text-[9px]">
                    <tr>
                      <th className="p-3 font-bold">Fecha / Hora</th>
                      <th className="p-3 font-bold">Mueble / SKU</th>
                      <th className="p-3 font-bold">Tipo Movimiento</th>
                      <th className="p-3 font-bold text-center">Cant.</th>
                      <th className="p-3 font-bold">Registrado por</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inventory-gray leading-normal">
                    <tr className="hover:bg-surface-variant/30">
                      <td className="p-3 font-mono text-on-surface-variant">25-May 16:42</td>
                      <td className="p-3"><strong className="text-wood-brown">Sofá Chesterfield</strong><span className="text-[10px] font-mono block">CHST-001</span></td>
                      <td className="p-3"><span className="bg-red-50 text-red-700 px-2.5 py-1 rounded font-bold font-mono text-[9px] uppercase border border-red-200">Salida por Venta</span></td>
                      <td className="p-3 font-bold text-center">-1</td>
                      <td className="p-3 font-semibold text-on-surface-variant">Andrea Valencia (Terminal POS)</td>
                    </tr>
                    <tr className="hover:bg-surface-variant/30">
                      <td className="p-3 font-mono text-on-surface-variant">25-May 12:05</td>
                      <td className="p-3"><strong className="text-wood-brown">Silla Roble Clásica</strong><span className="text-[10px] font-mono block">SIL-ROB-01</span></td>
                      <td className="p-3"><span className="bg-green-50 text-green-700 px-2.5 py-1 rounded font-bold font-mono text-[9px] uppercase border border-green-200">Entrada Producción</span></td>
                      <td className="p-3 font-bold text-center">+10</td>
                      <td className="p-3 font-semibold text-on-surface-variant">Claudio Martínez (Bodega GDT)</td>
                    </tr>
                    <tr className="hover:bg-surface-variant/30">
                      <td className="p-3 font-mono text-on-surface-variant">24-May 09:12</td>
                      <td className="p-3"><strong className="text-wood-brown">Mesa Comedor Pino</strong><span className="text-[10px] font-mono block">MES-PIN-06</span></td>
                      <td className="p-3"><span className="bg-red-50 text-red-700 px-2.5 py-1 rounded font-bold font-mono text-[9px] uppercase border border-red-200">Salida por Venta</span></td>
                      <td className="p-3 font-bold text-center">-2</td>
                      <td className="p-3 font-semibold text-on-surface-variant">Andrea Valencia (Terminal POS)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </article>

          </div>

        </div>
      )}

      {/* VIEW SECTION: ROLES AND ACCOUNT CONTROL HU-08 */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fadeIn">
          
          {/* Roles credentials list table */}
          <div className="lg:col-span-8 bg-white border border-inventory-gray rounded-2xl p-6 shadow-xs flex flex-col gap-4">
            <h3 className="font-extrabold text-base text-wood-brown pb-2 border-b border-inventory-gray">
              Cuentas de Usuarios con Privilegios de Acceso (HU-08)
            </h3>

            <div className="overflow-x-auto border border-inventory-gray rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead className="bg-[#442a22] text-white font-mono uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3 font-bold">Colaborador</th>
                    <th className="p-3 font-bold">Correo Electrónico</th>
                    <th className="p-3 font-bold">Rol Asignado</th>
                    <th className="p-3 font-bold text-center">Estado de Cuenta</th>
                    <th className="p-3 font-bold text-right pr-6">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-inventory-gray font-sans">
                  {rolesProfiles.map(u => (
                    <tr key={u.id} className="hover:bg-surface-variant/20 transition-colors">
                      <td className="p-3">
                        <div className="font-bold text-wood-brown">{u.name}</div>
                      </td>
                      <td className="p-3 font-mono font-semibold text-on-surface-variant">{u.email}</td>
                      <td className="p-3">
                        <span className="bg-surface-variant text-on-surface-variant px-2 py-1 rounded font-bold font-mono text-[10px] uppercase">
                          {u.role}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        <span className={`inline-block text-[10px] uppercase font-bold font-mono px-2 py-0.5 rounded ${
                          u.status === 'Activo' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      
                      <td className="p-3 text-right pr-6">
                        <button 
                          onClick={() => handleEditClick(u)}
                          className="bg-transparent border hover:bg-surface-variant text-wood-brown px-2 py-1 rounded text-[10px] font-bold cursor-pointer inline-flex items-center gap-1 transition-all active:scale-95"
                        >
                          <Edit className="w-3 h-3" /> Modificar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Warning block about security */}
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-xs text-red-800 leading-normal font-medium flex items-start gap-2 mt-2">
              <ShieldAlert className="w-5 h-5 shrink-0 text-red-600" />
              <span>
                <strong>ALERTA DE SEGURIDAD INTERNA:</strong> Los bodegueros solo pueden mover stock físico. Solo la cuenta de Administrador de Jorge Troncoso está autorizada a ver el Panel de Reportes e ingresar nuevos valores de catálogo económico.
              </span>
            </div>
          </div>

          {/* Edit / Create user panel on right sidebar */}
          <aside className="lg:col-span-4 bg-white border border-inventory-gray rounded-2xl p-6 shadow-sm flex flex-col gap-4">
            <h3 className="font-extrabold text-sm uppercase font-mono text-wood-brown border-b border-inventory-gray pb-2 flex items-center gap-1.5 shrink-0">
              {editingUser ? (
                <>
                  <Edit className="w-4 h-4 text-wood-brown" />
                  <span>Modificar Atribuciones</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4 text-wood-brown" />
                  <span>Registrar Colaborador</span>
                </>
              )}
            </h3>

            {editingUser ? (
              <form onSubmit={handleSaveRoleProfile} className="flex flex-col gap-4">
                
                {validationError && (
                  <p className="text-xs text-red-600 font-bold font-mono text-center bg-red-50 p-2 border rounded">{validationError}</p>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Nombre Colaborador</label>
                  <input 
                    type="text"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    className="p-2 bg-background border border-inventory-gray rounded text-xs outline-none focus:border-wood-brown"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Correo de Acceso Corporativo</label>
                  <input 
                    type="email"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    className="p-2 bg-background border border-inventory-gray rounded text-xs outline-none focus:border-wood-brown font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase">Nivel de Atribución (Rol)</label>
                  <select 
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as any)}
                    className="p-2 border border-inventory-gray bg-background rounded text-xs cursor-pointer font-bold"
                  >
                    <option value="Administrador">Administrador (Total Privilegios)</option>
                    <option value="Bodeguero">Bodeguero (Ins/Sal de Muebles)</option>
                    <option value="Vendedor">Vendedor (Cotizador/Mesón)</option>
                    <option value="Chofer">Chofer (App Transportes)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between border-t border-inventory-gray/60 pt-4 mt-2">
                  <button 
                    type="button" 
                    onClick={() => setEditingUser(null)}
                    className="px-3 py-1.5 border hover:bg-surface text-wood-brown text-xs rounded cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    disabled={isSaving}
                    className="px-4 py-2 bg-wood-brown hover:bg-primary text-white text-xs font-bold rounded flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
                  >
                    {isSaving && <Loader className="w-3.5 h-3.5 animate-spin" />}
                    <span>Confirmar Atribución</span>
                  </button>
                </div>

              </form>
            ) : (
              <form onSubmit={handleCreateUserSubmit} className="flex flex-col gap-4">
                <p className="text-xs text-on-surface-variant mb-1 leading-relaxed">
                  Cree una nueva cuenta de acceso para un colaborador de bodega, chofer o vendedor. Podrá iniciar sesión con esta contraseña.
                </p>

                {createUserError && (
                  <p className="text-xs text-rose-600 font-bold font-mono text-center bg-rose-50 p-2 border border-rose-100 rounded">
                    ⚠️ {createUserError}
                  </p>
                )}

                {createUserSuccess && (
                  <div className="text-xs text-green-700 font-bold font-mono text-center bg-green-50 p-2 border border-green-100 rounded flex items-center justify-center gap-1">
                    <Check className="w-4 h-4 text-green-600" />
                    <span>¡Colaborador registrado exitosamente!</span>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Nombre Completo
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="Ej. Juan Pérez"
                    value={createUserName}
                    onChange={(e) => setCreateUserName(e.target.value)}
                    className="p-2.5 bg-background border border-inventory-gray rounded-lg text-xs outline-none focus:border-wood-brown font-semibold text-wood-brown"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" /> Correo Electrónico
                  </label>
                  <input 
                    type="email"
                    required
                    placeholder="juan.perez@mueblestroncoso.com"
                    value={createUserEmail}
                    onChange={(e) => setCreateUserEmail(e.target.value)}
                    className="p-2.5 bg-background border border-inventory-gray rounded-lg text-xs outline-none focus:border-wood-brown font-mono font-semibold"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                    <Key className="w-3.5 h-3.5" /> Contraseña de Acceso
                  </label>
                  <input 
                    type="text"
                    required
                    placeholder="Asigne una contraseña fuerte"
                    value={createUserPassword}
                    onChange={(e) => setCreateUserPassword(e.target.value)}
                    className="p-2.5 bg-background border border-inventory-gray rounded-lg text-xs outline-none focus:border-wood-brown font-mono font-bold text-wood-brown"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono font-bold text-on-surface-variant uppercase flex items-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" /> Rol del Colaborador
                  </label>
                  <select 
                    value={createUserRole}
                    onChange={(e) => setCreateUserRole(e.target.value as any)}
                    className="p-2.5 border border-inventory-gray bg-background rounded-lg text-xs cursor-pointer font-bold w-full"
                  >
                    <option value="Administrador">Administrador (Total Privilegios)</option>
                    <option value="Bodeguero">Bodeguero (Gestión de Stock)</option>
                    <option value="Vendedor">Vendedor (Cotizador/Mesón)</option>
                    <option value="Chofer">Chofer (Transportes App)</option>
                  </select>
                </div>

                <button 
                  type="submit"
                  disabled={isSaving}
                  className="mt-2 w-full bg-wood-brown hover:bg-primary text-white font-bold text-xs p-3 rounded-lg flex items-center justify-center gap-1 cursor-pointer uppercase transition-all select-none active:scale-[0.98] disabled:bg-stone-300 disabled:text-stone-500"
                >
                  {isSaving ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Registrando...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-4 h-4" />
                      <span>Registrar Colaborador</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </aside>

        </div>
      )}

    </div>
  );
}
