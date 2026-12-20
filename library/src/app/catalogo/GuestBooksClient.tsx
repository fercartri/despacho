"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Library,
  Search,
  X,
  Loader2,
  LogIn,
  SlidersHorizontal,
  ChevronDown,
} from "lucide-react";

export type GuestBook = {
  id: string;
  title: string;
  year: number | null;
  edition: string | null;
  language: string | null;
  pages: number | null;
  cover_url: string | null;
  position_in_series: number | null;
  publishers: { name: string } | null;
  series: { name: string } | null;
  book_authors: { authors: { name: string } | null }[];
  book_genres: { genres: { name: string } | null }[];
};

type FilterKey = "author" | "publisher" | "genre" | "series";

export default function GuestBooksClient({
  books,
  initialQuery,
  allAuthors,
  allPublishers,
  allGenres,
  allSeries,
}: {
  books: GuestBook[];
  initialQuery: string;
  allAuthors: string[];
  allPublishers: string[];
  allGenres: string[];
  allSeries: string[];
}) {
  const [selectedBook, setSelectedBook] = useState<GuestBook | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedAuthors, setSelectedAuthors] = useState<string[]>(
    searchParams.get("author") ? searchParams.get("author")!.split(",") : []
  );
  const [selectedPublishers, setSelectedPublishers] = useState<string[]>(
    searchParams.get("publisher") ? searchParams.get("publisher")!.split(",") : []
  );
  const [selectedGenres, setSelectedGenres] = useState<string[]>(
    searchParams.get("genre") ? searchParams.get("genre")!.split(",") : []
  );
  const [selectedSeries, setSelectedSeries] = useState<string[]>(
    searchParams.get("series") ? searchParams.get("series")!.split(",") : []
  );

  const updateUrlFilters = (updated: Partial<Record<FilterKey, string[]>>) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());

      const filtersMap: Record<FilterKey, string[]> = {
        author: updated.author ?? selectedAuthors,
        publisher: updated.publisher ?? selectedPublishers,
        genre: updated.genre ?? selectedGenres,
        series: updated.series ?? selectedSeries,
      };

      (Object.entries(filtersMap) as [FilterKey, string[]][]).forEach(([key, values]) => {
        if (values.length > 0) {
          params.set(key, values.join(","));
        } else {
          params.delete(key);
        }
      });

      router.replace(`/catalogo${params.toString() ? `?${params.toString()}` : ""}`, {
        scroll: false,
      });
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) {
        params.set("q", value);
      } else {
        params.delete("q");
      }
      router.replace(`/catalogo${params.toString() ? `?${params.toString()}` : ""}`, {
        scroll: false,
      });
    });
  };

  const toggleFilterItem = (
    item: string,
    list: string[],
    setList: (val: string[]) => void,
    filterKey: FilterKey
  ) => {
    const updatedList = list.includes(item)
      ? list.filter((i) => i !== item)
      : [...list, item];

    setList(updatedList);
    updateUrlFilters({ [filterKey]: updatedList });
  };

  const resetAllFilters = () => {
    setSelectedAuthors([]);
    setSelectedPublishers([]);
    setSelectedGenres([]);
    setSelectedSeries([]);

    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString());
      (["author", "publisher", "genre", "series"] as FilterKey[]).forEach((k) =>
        params.delete(k)
      );
      router.replace(`/catalogo${params.toString() ? `?${params.toString()}` : ""}`, {
        scroll: false,
      });
    });
  };

  const activeFiltersCount =
    selectedAuthors.length +
    selectedPublishers.length +
    selectedGenres.length +
    selectedSeries.length;

  const filterGroups: {
    key: FilterKey;
    label: string;
    options: string[];
    selected: string[];
    setSelected: (val: string[]) => void;
    emptyText: string;
  }[] = [
    {
      key: "author",
      label: "Autor",
      options: allAuthors,
      selected: selectedAuthors,
      setSelected: setSelectedAuthors,
      emptyText: "No hay autores",
    },
    {
      key: "publisher",
      label: "Editorial",
      options: allPublishers,
      selected: selectedPublishers,
      setSelected: setSelectedPublishers,
      emptyText: "No hay editoriales",
    },
    {
      key: "genre",
      label: "Género",
      options: allGenres,
      selected: selectedGenres,
      setSelected: setSelectedGenres,
      emptyText: "No hay géneros",
    },
    {
      key: "series",
      label: "Saga",
      options: allSeries,
      selected: selectedSeries,
      setSelected: setSelectedSeries,
      emptyText: "No hay sagas",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <header className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Catálogo</h1>
          <p className="text-sm text-gray-500 mt-1">Vista de invitado · Solo lectura</p>
        </div>

        <Link
          href="/login"
          className="bg-white text-gray-700 border border-gray-300 px-4 py-2 rounded-md hover:bg-gray-50 transition font-medium shadow-sm flex items-center gap-2 text-sm"
        >
          <LogIn className="w-4 h-4" /> Iniciar sesión
        </Link>
      </header>

      {/* BARRA DE BÚSQUEDA Y BOTÓN DE FILTROS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-xl">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
            {isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Search className="w-5 h-5" />
            )}
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Buscar por título de libro..."
            className="w-full pl-10 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent shadow-sm transition-all text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                const params = new URLSearchParams(searchParams.toString());
                params.delete("q");
                router.replace(`/catalogo${params.toString() ? `?${params.toString()}` : ""}`, {
                  scroll: false,
                });
              }}
              className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors shadow-sm cursor-pointer ${
            activeFiltersCount > 0
              ? "bg-gray-900 text-white border-gray-900 hover:bg-gray-800"
              : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filtros</span>
          {activeFiltersCount > 0 && (
            <span className="ml-1 w-5 h-5 rounded-full bg-white text-gray-900 text-xs font-bold flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* PANEL DESPLEGABLE DE FILTROS PÚBLICOS */}
      {isFiltersOpen && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8 shadow-md transition-all">
          <div className="flex justify-between items-center pb-4 mb-4 border-b border-gray-100">
            <h3 className="font-bold text-gray-900 text-base">Filtrar catálogo</h3>
            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-medium text-red-600 hover:text-red-800 transition-colors cursor-pointer"
              >
                Resetear filtros
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filterGroups.map((group) => (
              <div key={group.key} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(openDropdown === group.key ? null : group.key)}
                  className="w-full flex justify-between items-center px-3.5 py-2 text-xs font-medium bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <span className="truncate">
                    {group.label} {group.selected.length > 0 && `(${group.selected.length})`}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                </button>

                {openDropdown === group.key && (
                  <div className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto p-2 space-y-1">
                    {group.options.map((opt) => (
                      <label
                        key={opt}
                        className="flex items-center gap-2 px-2 py-1.5 hover:bg-gray-50 rounded text-xs cursor-pointer text-gray-700"
                      >
                        <input
                          type="checkbox"
                          checked={group.selected.includes(opt)}
                          onChange={() =>
                            toggleFilterItem(opt, group.selected, group.setSelected, group.key)
                          }
                          className="rounded border-gray-300 text-gray-900 focus:ring-gray-900 w-3.5 h-3.5"
                        />
                        <span className="truncate">{opt}</span>
                      </label>
                    ))}
                    {group.options.length === 0 && (
                      <p className="text-xs text-gray-400 p-2 text-center">{group.emptyText}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GRID DE LIBROS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {books.map((book) => {
          const authorNames =
            book.book_authors
              .map((ba) => ba.authors?.name)
              .filter(Boolean)
              .join(", ") || "Autor desconocido";

          return (
            <div
              key={book.id}
              onClick={() => setSelectedBook(book)}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg hover:border-gray-300 transition-all cursor-pointer flex flex-col group"
            >
              <div className="h-56 bg-gray-100 flex items-center justify-center text-gray-400 relative border-b border-gray-100">
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={`Portada de ${book.title}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <span className="text-xs text-gray-400">Sin portada</span>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h2 className="font-bold text-lg text-gray-900 line-clamp-1 mb-1">{book.title}</h2>
                <p className="text-sm text-gray-600 mb-3 line-clamp-1">{authorNames}</p>

                {book.series?.name && (
                  <p className="mt-auto text-xs text-indigo-700 font-medium bg-indigo-50 inline-flex items-center gap-1 px-2 py-0.5 rounded-md max-w-full w-fit">
                    <Library className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">
                      {book.series.name}{" "}
                      {book.position_in_series ? `(#${book.position_in_series})` : ""}
                    </span>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {books.length === 0 && (
        <div className="text-center bg-white rounded-lg border border-gray-200 p-12 mt-4 shadow-sm">
          <p className="text-gray-500">
            No se ha encontrado ningún libro con los filtros seleccionados
          </p>
        </div>
      )}

      {/* MODAL DE DETALLE (Solo campos públicos) */}
      {selectedBook && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-gray-900/60 backdrop-blur-sm"
          onClick={() => setSelectedBook(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto relative flex flex-col md:flex-row"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedBook(null)}
              className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full hover:bg-gray-200 text-gray-500 transition-colors z-10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-full md:w-2/5 bg-gray-50 flex items-center justify-center p-8 border-r border-gray-100">
              {selectedBook.cover_url ? (
                <img
                  src={selectedBook.cover_url}
                  alt={`Portada de ${selectedBook.title}`}
                  className="w-full max-h-[65vh] rounded-md shadow-md object-contain"
                />
              ) : (
                <div className="w-44 h-64 bg-gray-200 rounded-md flex items-center justify-center text-gray-400 text-sm">
                  Sin portada
                </div>
              )}
            </div>

            <div className="p-8 w-full md:w-3/5">
              <h2 className="text-2xl font-bold text-gray-900 mb-1 pr-8">{selectedBook.title}</h2>
              <p className="text-base text-gray-600 mb-5 font-medium">
                {selectedBook.book_authors
                  .map((ba) => ba.authors?.name)
                  .filter(Boolean)
                  .join(", ") || "Autor desconocido"}
              </p>

              {selectedBook.book_genres.length > 0 && (
                <div className="flex gap-2 mb-6 flex-wrap">
                  {selectedBook.book_genres.map((bg) =>
                    bg.genres?.name ? (
                      <span
                        key={bg.genres.name}
                        className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-700 rounded-full"
                      >
                        {bg.genres.name}
                      </span>
                    ) : null
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">
                    Editorial
                  </p>
                  <p className="text-gray-900">{selectedBook.publishers?.name || "-"}</p>
                </div>

                <div>
                  <p className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">
                    Saga / Colección
                  </p>
                  <p className="text-gray-900">
                    {selectedBook.series?.name
                      ? `${selectedBook.series.name}${
                          selectedBook.position_in_series
                            ? ` (Vol. ${selectedBook.position_in_series})`
                            : ""
                        }`
                      : "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">
                    Año
                  </p>
                  <p className="text-gray-900">{selectedBook.year ?? "-"}</p>
                </div>

                <div>
                  <p className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">
                    Edición
                  </p>
                  <p className="text-gray-900">{selectedBook.edition || "-"}</p>
                </div>

                <div>
                  <p className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">
                    Páginas
                  </p>
                  <p className="text-gray-900">
                    {selectedBook.pages ? `${selectedBook.pages} pág.` : "-"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-400 font-medium text-xs uppercase tracking-wider mb-1">
                    Idioma
                  </p>
                  <p className="text-gray-900">{selectedBook.language || "-"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}