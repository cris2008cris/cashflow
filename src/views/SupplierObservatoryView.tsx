import React, { useState } from 'react';
import { useFinancial } from '../context/FinancialContext';
import {
  Building2,
  Phone,
  Mail,
  MapPin,
  TrendingDown,
  TrendingUp,
  Search,
  Plus,
  AlertCircle,
  Truck,
  DollarSign,
  Tag
} from 'lucide-react';

export interface Supplier {
  id: string;
  name: string;
  category: string;
  country: string;
  city: string;
  phone: string;
  email: string;
  creditTerms: string; // 'Contado' | '15 Días' | '30 Días'
  products: Array<{
    name: string;
    wholesalePrice: number;
    retailPriceRef: number;
    minOrderQuantity: number;
    unit: string;
    shippingCost: number;
    marginPercent: number;
  }>;
}

export const SupplierObservatoryView: React.FC = () => {
  const { formatMoney } = useFinancial();
  const [searchTerm, setSearchTerm] = useState('');

  const [suppliers, setSuppliers] = useState<Supplier[]>([
    {
      id: 'sup-1',
      name: 'Distribuidora Mayorista CEMEX / Canal Nicaragua',
      category: 'Construcción',
      country: 'Nicaragua',
      city: 'Managua (Carretera Norte)',
      phone: '+505 2255-8000',
      email: 'ventas.nicaragua@cemex.com',
      creditTerms: '15 Días Crédito',
      products: [
        { name: 'Cemento Gris Canal 42.5kg (Lote 300 bolsas)', wholesalePrice: 410, retailPriceRef: 480, minOrderQuantity: 300, unit: 'Bolsas', shippingCost: 10, marginPercent: 14.5 },
      ],
    },
    {
      id: 'sup-2',
      name: 'Pinturas SUR de Nicaragua S.A.',
      category: 'Pinturas & Acabados',
      country: 'Nicaragua / Costa Rica',
      city: 'Managua (Km 6 Carretera Norte)',
      phone: '+505 2249-1100',
      email: 'pedidos@gruposur.com',
      creditTerms: '30 Días Crédito',
      products: [
        { name: 'Pintura Látex Blanca Sur 1 Galón (Caja de 4)', wholesalePrice: 620, retailPriceRef: 850, minOrderQuantity: 12, unit: 'Galones', shippingCost: 0, marginPercent: 27.0 },
      ],
    },
    {
      id: 'sup-3',
      name: 'Amanco Wavin Nicaragua',
      category: 'Fontanería & PVC',
      country: 'Nicaragua',
      city: 'Managua (Pista Sabana Grande)',
      phone: '+505 2263-2200',
      email: 'servicio.amanco@wavin.com',
      creditTerms: 'Contado con 5% Descuento',
      products: [
        { name: 'Tubo PVC 1/2 pulgada Presión 6m (Lote 100 tubos)', wholesalePrice: 85, retailPriceRef: 130, minOrderQuantity: 50, unit: 'Tubos', shippingCost: 5, marginPercent: 34.6 },
      ],
    },
    {
      id: 'sup-4',
      name: 'Hetzner Cloud & DigitalOcean Global',
      category: 'Infraestructura TI / Servidores',
      country: 'Alemania / EE.UU.',
      city: 'Servidores Cloud Globales',
      phone: 'Online Support 24/7',
      email: 'billing@hetzner.com',
      creditTerms: 'Tarjeta de Crédito / Factura Mensual',
      products: [
        { name: 'Servidor VPS Linux para Pos-Code (4 vCPU, 8GB RAM, NVMe)', wholesalePrice: 15 * 36.6243, retailPriceRef: 200 * 36.6243, minOrderQuantity: 1, unit: 'Mes', shippingCost: 0, marginPercent: 92.5 },
      ],
    },
  ]);

  const filtered = suppliers.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.products.some((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-emerald-400" />
            <h1 className="text-2xl font-black tracking-tight text-white">Observatorio de Proveedores y Precios</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Catálogo auditado de proveedores mayoristas, cotizaciones históricas, costos de flete y comparativa de márgenes comerciales.
          </p>
        </div>
      </div>

      {/* Buscador */}
      <div className="flex items-center gap-2 bg-navy-900 border border-slate-800 rounded-xl px-3 py-1.5 w-full sm:w-96 text-xs">
        <Search size={16} className="text-slate-400" />
        <input
          type="text"
          placeholder="Buscar por proveedor, producto o categoría..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="bg-transparent text-white placeholder-slate-500 focus:outline-none w-full"
        />
      </div>

      {/* Grid de Proveedores */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {filtered.map((sup) => (
          <div key={sup.id} className="rounded-2xl border border-slate-800 bg-navy-900 p-6 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {sup.category}
                </span>
                <h3 className="text-base font-bold text-white mt-1">{sup.name}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} className="text-slate-500" /> {sup.city}, {sup.country}
                </p>
              </div>

              <span className="text-xs font-bold text-slate-300 bg-navy-950 px-2.5 py-1 rounded-lg border border-slate-800">
                {sup.creditTerms}
              </span>
            </div>

            <div className="text-xs text-slate-400 space-y-1">
              <p className="flex items-center gap-1.5"><Phone size={13} className="text-slate-500" /> Tel: {sup.phone}</p>
              <p className="flex items-center gap-1.5"><Mail size={13} className="text-slate-500" /> Email: {sup.email}</p>
            </div>

            {/* Catálogo de Productos y Márgenes */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-bold uppercase text-slate-400">Productos Cotizados & Márgenes:</span>
              {sup.products.map((p, idx) => (
                <div key={idx} className="rounded-xl bg-navy-950 p-3 border border-slate-800/80 space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-white">
                    <span>{p.name}</span>
                    <span className="text-emerald-400">+{p.marginPercent}% Margen</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                    <div>
                      <span>Precio Mayorista:</span>
                      <p className="font-mono font-bold text-white mt-0.5">{formatMoney(p.wholesalePrice)}</p>
                    </div>
                    <div>
                      <span>P. Venta Ref:</span>
                      <p className="font-mono font-bold text-slate-300 mt-0.5">{formatMoney(p.retailPriceRef)}</p>
                    </div>
                    <div>
                      <span>Compra Mínima:</span>
                      <p className="font-mono font-bold text-cyan-400 mt-0.5">{p.minOrderQuantity} {p.unit}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
