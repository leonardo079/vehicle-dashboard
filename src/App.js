import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Car, Wrench, DollarSign, TrendingUp } from 'lucide-react';

const API_BASE_URL = 'http://localhost:8000';

const App = () => {
  const [vehiculos, setVehiculos] = useState([]);
  const [mantenimientos, setMantenimientos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [vehiculosRes, mantenimientosRes] = await Promise.all([
        fetch(`${API_BASE_URL}/vehiculos/`),
        fetch(`${API_BASE_URL}/mantenimiento/`)
      ]);

      if (!vehiculosRes.ok || !mantenimientosRes.ok) {
        throw new Error('Error al cargar los datos');
      }

      const vehiculosData = await vehiculosRes.json();
      const mantenimientosData = await mantenimientosRes.json();

      setVehiculos(vehiculosData);
      setMantenimientos(mantenimientosData);
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getCostsByVehicle = () => {
    const costsMap = {};
    
    mantenimientos.forEach(m => {
      const vehiculo = vehiculos.find(v => v.id === m.id_vehiculo);
      const placa = vehiculo?.placa || `Vehículo ${m.id_vehiculo}`;
      
      if (!costsMap[placa]) {
        costsMap[placa] = 0;
      }
      costsMap[placa] += m.costo;
    });

    return Object.entries(costsMap)
      .map(([placa, costo]) => ({
        placa,
        costo: parseFloat(costo.toFixed(2))
      }))
      .sort((a, b) => b.costo - a.costo);
  };

  const getMaintenanceByType = () => {
    const typeMap = {};
    
    mantenimientos.forEach(m => {
      if (!typeMap[m.tipo_servicio]) {
        typeMap[m.tipo_servicio] = { count: 0, total: 0 };
      }
      typeMap[m.tipo_servicio].count += 1;
      typeMap[m.tipo_servicio].total += m.costo;
    });

    return Object.entries(typeMap).map(([tipo, data]) => ({
      tipo,
      cantidad: data.count,
      costoTotal: parseFloat(data.total.toFixed(2))
    }));
  };

  const getKilometrageVsFrequency = () => {
    const vehicleData = vehiculos.map(v => {
      const maintenanceCount = mantenimientos.filter(m => m.id_vehiculo === v.id).length;
      return {
        placa: v.placa,
        kilometraje: v.kilometraje,
        mantenimientos: maintenanceCount,
        tipo: v.tipo
      };
    }).sort((a, b) => a.kilometraje - b.kilometraje);

    return vehicleData;
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 text-lg">Cargando datos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full">
          <div className="text-red-500 text-6xl mb-4 text-center">⚠️</div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 text-center">Error de Conexión</h2>
          <p className="text-slate-600 mb-6 text-center">{error}</p>
          <p className="text-sm text-slate-500 mb-4 text-center">
            Asegúrate de que la API esté corriendo en {API_BASE_URL}
          </p>
          <button 
            onClick={fetchData}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  const costsByVehicle = getCostsByVehicle();
  const maintenanceByType = getMaintenanceByType();
  const kilometrageData = getKilometrageVsFrequency();

  const totalCosts = mantenimientos.reduce((sum, m) => sum + m.costo, 0);
  const totalVehicles = vehiculos.length;
  const totalMaintenances = mantenimientos.length;
  const avgCostPerVehicle = totalVehicles > 0 ? totalCosts / totalVehicles : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-800 mb-2 flex items-center gap-3">
            <Car className="text-blue-600" size={40} />
            Dashboard de Vehículos
          </h1>
          <p className="text-slate-600">Análisis de costos y mantenimientos</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Total Vehículos</p>
                <p className="text-3xl font-bold text-slate-800">{totalVehicles}</p>
              </div>
              <Car className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Total Mantenimientos</p>
                <p className="text-3xl font-bold text-slate-800">{totalMaintenances}</p>
              </div>
              <Wrench className="text-green-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-amber-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Costo Total</p>
                <p className="text-3xl font-bold text-slate-800">${totalCosts.toFixed(2)}</p>
              </div>
              <DollarSign className="text-amber-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Promedio por Vehículo</p>
                <p className="text-3xl font-bold text-slate-800">${avgCostPerVehicle.toFixed(2)}</p>
              </div>
              <TrendingUp className="text-purple-500" size={32} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Costos Acumulados por Vehículo</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={costsByVehicle}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="placa" tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }}
                  formatter={(value) => [`$${value}`, 'Costo']}
                />
                <Bar dataKey="costo" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">Mantenimientos por Tipo de Servicio</h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={maintenanceByType}
                  dataKey="cantidad"
                  nameKey="tipo"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ tipo, cantidad }) => `${tipo}: ${cantidad}`}
                  labelLine={{ stroke: '#64748b' }}
                >
                  {maintenanceByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Kilometraje vs Frecuencia de Mantenimientos</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={kilometrageData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="placa" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 12 }} label={{ value: 'Kilometraje', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 12 }} label={{ value: 'Mantenimientos', angle: 90, position: 'insideRight', fill: '#64748b' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: 'white' }}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="kilometraje" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} name="Kilometraje" />
              <Line yAxisId="right" type="monotone" dataKey="mantenimientos" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 4 }} name="Mantenimientos" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={fetchData}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg shadow-md transition-colors inline-flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Actualizar Datos
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;