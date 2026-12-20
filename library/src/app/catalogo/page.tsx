import { createClient } from "@/utils/supabase/server";
import GuestBooksClient, { GuestBook } from "./GuestBooksClient";

export const dynamic = "force-dynamic";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    series?: string;
    author?: string;
    genre?: string;
    publisher?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();

  const searchQuery = params?.q?.trim() || "";
  const selectedSeries = params?.series ? params.series.split(",") : [];
  const selectedAuthors = params?.author ? params.author.split(",") : [];
  const selectedGenres = params?.genre ? params.genre.split(",") : [];
  const selectedPublishers = params?.publisher ? params.publisher.split(",") : [];

  let query = supabase.from("books").select(`
    id,
    title,
    year,
    edition,
    language,
    pages,
    cover_url,
    position_in_series,
    publishers (name),
    series (name),
    book_authors (authors (name)),
    book_genres (genres (name))
  `);

  if (searchQuery) {
    query = query.ilike("title", `%${searchQuery}%`);
  }

  const { data, error } = await query;

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-8">
        <p className="text-red-500">No se pudo cargar el catálogo: {error.message}</p>
      </main>
    );
  }

  let books = ((data as unknown as GuestBook[]) || []).filter(Boolean);

  if (selectedSeries.length > 0) {
    books = books.filter((b) => b.series?.name && selectedSeries.includes(b.series.name));
  }
  if (selectedPublishers.length > 0) {
    books = books.filter((b) => b.publishers?.name && selectedPublishers.includes(b.publishers.name));
  }
  if (selectedAuthors.length > 0) {
    books = books.filter((b) => {
      const authors = b.book_authors.map((ba) => ba.authors?.name).filter(Boolean);
      return selectedAuthors.some((a) => authors.includes(a));
    });
  }
  if (selectedGenres.length > 0) {
    books = books.filter((b) => {
      const genres = b.book_genres.map((bg) => bg.genres?.name).filter(Boolean);
      return selectedGenres.some((g) => genres.includes(g));
    });
  }

  books.sort((a, b) => {
    const seriesA = a.series?.name || "";
    const seriesB = b.series?.name || "";
    if (seriesA !== seriesB) {
      if (!seriesA) return 1;
      if (!seriesB) return -1;
      return seriesA.localeCompare(seriesB);
    }

    const posA = a.position_in_series ?? 999999;
    const posB = b.position_in_series ?? 999999;
    if (posA !== posB) return posA - posB;

    return (a.title || "").localeCompare(b.title || "");
  });

  const [
    { data: authorsData },
    { data: publishersData },
    { data: genresData },
    { data: seriesData },
  ] = await Promise.all([
    supabase.from("authors").select("name").order("name", { ascending: true }),
    supabase.from("publishers").select("name").order("name", { ascending: true }),
    supabase.from("genres").select("name").order("name", { ascending: true }),
    supabase.from("series").select("name").order("name", { ascending: true }),
  ]);

  const allAuthors = authorsData?.map((a) => a.name).filter(Boolean) || [];
  const allPublishers = publishersData?.map((p) => p.name).filter(Boolean) || [];
  const allGenres = genresData?.map((g) => g.name).filter(Boolean) || [];
  const allSeries = seriesData?.map((s) => s.name).filter(Boolean) || [];

  return (
    <main className="min-h-screen bg-gray-50 p-8 pb-16">
      <GuestBooksClient
        books={books}
        initialQuery={searchQuery}
        allAuthors={allAuthors}
        allPublishers={allPublishers}
        allGenres={allGenres}
        allSeries={allSeries}
      />
    </main>
  );
}