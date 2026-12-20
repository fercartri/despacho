'use client'

import { useState } from 'react'
import Link from 'next/link'
import ActionButtons from '@/components/ActionButtons'
import { deleteSeries } from '@/app/actions/delete'
import { SeriesIcon } from '@/components/EntityIcons'
import { ChevronDown, Eye, Search, X } from 'lucide-react'

type Book = {
  id: string
  title: string
  status: string
  position_in_series: number | null
}

type Series = {
  id: string
  name: string
  books: Book[]
}

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

export default function SeriesAccordion({ seriesList }: { seriesList: Series[] }) {
  // Guardamos qué sagas están desplegadas (por ID)
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [searchQuery, setSearchQuery] = useState('')

  const toggleSeries = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
  }

  if (!seriesList || seriesList.length === 0) {
    return null
  }

  const normalizedQuery = normalizeText(searchQuery)
  const filteredSeries = normalizedQuery
    ? seriesList.filter(item => normalizeText(item.name).includes(normalizedQuery))
    : seriesList

  return (
    <div className="flex flex-col gap-4">
      {/* BARRA DE BÚSQUEDA */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-2">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar saga por nombre..."
            className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-800 text-gray-900 placeholder:text-gray-400 text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 text-gray-400 hover:text-gray-700 transition-colors cursor-pointer"
              title="Limpiar búsqueda"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {searchQuery && (
          <p className="text-xs text-gray-500 mt-2">
            {filteredSeries.length === 0
              ? `No se encontraron sagas con "${searchQuery}"`
              : `Mostrando ${filteredSeries.length} ${filteredSeries.length === 1 ? 'resultado' : 'resultados'}`}
          </p>
        )}
      </div>

      {/* RESULTADOS */}
      {filteredSeries.length > 0 ? (
        filteredSeries.map((item) => {
          const isExpanded = expanded[item.id]

          // Ordenamos los libros por su posición en la saga (los que no tienen número van al final)
          const sortedBooks = [...item.books].sort((a, b) => {
            const posA = a.position_in_series || 9999
            const posB = b.position_in_series || 9999
            return posA - posB
          })

          return (
            <div
              key={item.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group/series transition-all"
            >
              {/* CABECERA (Siempre visible) */}
              <div
                onClick={() => toggleSeries(item.id)}
                className="flex justify-between items-center p-5 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                {/* Info de la Saga */}
                <div className="flex items-center gap-4">
                  <SeriesIcon />
                  <h2 className="text-xl font-bold text-gray-900">{item.name}</h2>
                  <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                    {item.books.length} {item.books.length === 1 ? 'libro' : 'libros'}
                  </span>
                </div>

                {/* Botones de acción y Flecha */}
                <div className="flex items-center gap-4">
                  <div
                    className="opacity-0 group-hover/series:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ActionButtons
                      id={item.id}
                      editUrl={`/series/${item.id}/edit`}
                      deleteAction={deleteSeries}
                      confirmMessage={
                        item.books.length > 0
                          ? `¿Seguro que quieres borrar "${item.name}"? Se eliminarán para simepre los ${item.books.length} libros que contiene`
                          : `¿Seguro que quieres borrar la saga "${item.name}"?`
                      }
                    />
                  </div>

                  <ChevronDown className={`text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* CONTENIDO DESPLEGABLE (Libros) */}
              {isExpanded && (
                <div className="bg-gray-50/50 border-t border-gray-100">
                  {sortedBooks.length > 0 ? (
                    <ul className="divide-y divide-gray-100">
                      {sortedBooks.map((book) => (
                        <li key={book.id} className="flex justify-between items-center px-6 py-4 hover:bg-white transition-colors">
                          <div className="flex items-center gap-4">
                            {/* Número de volumen destacado */}
                            <span className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm">
                              {book.position_in_series || '-'}
                            </span>
                            <span className="font-semibold text-gray-900">{book.title}</span>
                          </div>

                          <div className="flex items-center gap-4">
                            {/* Estado del libro */}
                            <span className={`px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                              book.status === 'Disponible' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                            }`}>
                              {book.status}
                            </span>

                            <Link
                              href={`/books?bookId=${book.id}`}
                              className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-100 rounded-lg transition-colors"
                              title="Ver detalles completos del libro"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="p-6 text-center text-gray-500 italic text-sm">
                      Todavía no hay libros registrados para esta serie
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })
      ) : (
        <div className="text-center bg-white rounded-xl border border-gray-200 p-10 shadow-sm">
          <p className="text-gray-500">No hay sagas que coincidan con "{searchQuery}"</p>
        </div>
      )}
    </div>
  )
}