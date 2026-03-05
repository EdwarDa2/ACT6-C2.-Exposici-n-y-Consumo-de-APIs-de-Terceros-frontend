"use client";

import { useState, FormEvent } from 'react';

// Interfaz para la API de Animals
interface AnimalData {
  name: string;
  taxonomy: {
    scientific_name: string;
  };
  locations: string[];
  characteristics: {
    diet: string;
    lifespan: string;
    top_speed: string;
    habitat: string;
  };
}

export default function Home() {
  const [data, setData] = useState<AnimalData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  const searchAnimal = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!searchTerm.trim()) return;

    setLoading(true);
    setError(null);
    setData([]);

    try {
      const fetchUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}?name=${searchTerm}`;
      const response = await fetch(fetchUrl);
      
      if (!response.ok) throw new Error('Error al conectar con el servidor proxy');
      
      const result = await response.json();
      
      if (result.length === 0) {
        throw new Error('No se encontraron animales con ese nombre.');
      }
      
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8 font-sans text-gray-900">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-center mb-8 text-indigo-600">
          Explorador de Especies
        </h1>

        {/* Barra de Búsqueda */}
        <form onSubmit={searchAnimal} className="flex gap-4 mb-10 justify-center">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Ej. lion, cheetah, eagle..."
            className="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button 
            type="submit"
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
          >
            Buscar
          </button>
        </form>

        {/* Estado 1: Loading */}
        {loading && (
          <div className="text-center mt-12">
            <p className="text-xl text-gray-500 font-medium">Cargando resultados...</p>
          </div>
        )}

        {/* Estado 2: Error [cite: 28] */}
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 rounded mt-8 shadow-sm" role="alert">
            <p className="font-bold">¡Ups! Algo salió mal</p>
            <p>{error}</p>
          </div>
        )}

        {/* Estado 3: Success [cite: 27] */}
        {!loading && !error && data.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.map((animal, index) => (
              <div key={index} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition border border-gray-100">
                <div className="p-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-1">{animal.name}</h2>
                  <p className="text-sm text-indigo-500 italic mb-4 font-medium">{animal.taxonomy.scientific_name}</p>
                  
                  <div className="space-y-3 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
                    <p><span className="font-semibold text-gray-800">Dieta:</span> {animal.characteristics.diet || 'No especificada'}</p>
                    <p><span className="font-semibold text-gray-800">Hábitat:</span> {animal.characteristics.habitat || animal.locations.join(', ')}</p>
                    <p><span className="font-semibold text-gray-800">Velocidad Máx:</span> {animal.characteristics.top_speed || 'N/A'}</p>
                    <p><span className="font-semibold text-gray-800">Esperanza de vida:</span> {animal.characteristics.lifespan || 'N/A'}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}