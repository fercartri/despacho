'use client'

import { useState } from 'react'
import Link from 'next/link'
import ActionButtons from '@/components/ActionButtons'
import { deleteAuthor } from '@/app/actions/delete'
import { AuthorAvatar } from '@/components/EntityIcons'
import { ChevronDown, Eye, Search, X } from 'lucide-react'

type Book = {
  id: string
  title: string
  status: string
  series?: { name: string } | null
  position_in_series?: number | null
}

export type AuthorWithBooks = {
  id: string
  name: string
  book_authors: {
    books: Book | null
  }[]
}

const normalizeText = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

export default function AuthorsAccordion({ authorsList }: { authorsList: AuthorWithBooks[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})
  const [searchQuery, setSearchQuery] = useState('')

  const toggleAuthor = (id: string) => {
    setExpanded(prev => ({ ...prev, [id]: !prev[id] }))
  }

  if (!authorsList || authorsList.length === 0) {
    return null
  }

  const normalizedQuery = normalizeText(searchQuery)
  const filteredAuthors = normalizedQuery
    ? authorsList.filter(author => normalizeText(author.name).includes(normalizedQuery))
    : authorsList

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
            placeholder="Buscar autor por nombre..."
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
            {filteredAuthors.length === 0
              ? `No se encontraron autores con "${searchQuery}"`
              : `Mostrando ${filteredAuthors.length} ${filteredAuthors.length === 1 ? 'resultado' : 'resultados'}`}
          </p>
        )}
      </div>

      {/* RESULTADOS */}
      {filteredAuthors.length > 0 ? (
        filteredAuthors.map((author) => {
          const isExpanded = expanded[author.id]

          // Extraemos los libros válidos de la tabla intermedia y los ordenamos por título
          const books = author.book_authors
            .map(ba => ba.books)
            .filter((b): b is Book => b !== null)
            .sort((a, b) => a.title.localeCompare(b.title))

          return (
            <div
              key={author.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden group/author transition-all"
            >
              {/* CABECERA */}
              <div
                onClick={() => toggleAuthor(author.id)}
                className="flex justify-between items-center p-5 cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <AuthorAvatar name={author.name} />
                  <h2 className="text-xl font-bold text-gray-900">{author.name}</h2>
                  <span className="px-2.5 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-bold">
                    {books.length} {books.length === 1 ? 'libro' : 'libros'}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <div
                    className="opacity-0 group-hover/author:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ActionButtons
                      id={author.id}
                      editUrl={`/authors/${author.id}/edit`}
                      deleteAction={deleteAuthor}
                      confirmMessage={
                        books.length > 0
                          ? `¿Seguro que quieres borrar al autor "${author.name}"? Se desvinculará de sus ${books.length} libros (los libros no se borrarán).`
                          : `¿Seguro que quieres borrar al autor "${author.name}"?`
                      }
                    />
                  </div>
                  <ChevronDown className={`text-gray-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
              </div>

              {/* CONTENIDO DESPLEGABLE */}
              {isExpanded && (
                <div className="bg-gray-50/50 border-t border-gray-100">
                  {books.length > 0 ? (
                    <ul className="divide-y divide-gray-100">
                      {books.map((book) => (
                        <li key={book.id} className="flex justify-between items-center px-6 py-4 hover:bg-white transition-colors">
                          <div className="flex flex-col min-w-0 pr-4">
                            <span className="font-semibold text-gray-900 truncate">{book.title}</span>
                            {book.series?.name && (
                              <span className="text-xs text-indigo-600 font-medium truncate mt-0.5">
                                {book.series.name} {book.position_in_series ? `(#${book.position_in_series})` : ''}
                              </span>
                            )}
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
                    <div className="p-6 text-center text-gray-500 text-sm">
                      Todavía no hay libros registrados para este autor
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })
      ) : (
        <div className="text-center bg-white rounded-xl border border-gray-200 p-10 shadow-sm">
          <p className="text-gray-500">No hay autores que coincidan con "{searchQuery}"</p>
        </div>
      )}
    </div>
  )
}