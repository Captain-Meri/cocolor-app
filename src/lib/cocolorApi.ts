import { supabase } from '@/lib/supabase';
import { Artwork } from '@/types/cocolor';

export interface BookInfo {
  isbn: string;
  title: string;
  author: string;
  cover_url: string;
  publisher?: string;
  total_pages?: number;
  isNew?: boolean;
}


// 1. Buch per ISBN aus Supabase laden oder automatisch per OpenLibrary anlegen
export async function getOrCreateBookByIsbn(rawIsbn: string): Promise<BookInfo> {
  const isbn = rawIsbn.replace(/[^0-9X]/gi, '');

  const { data: existing } = await supabase
    .from('books')
    .select('*')
    .eq('isbn', isbn)
    .maybeSingle();

  if (existing) {
    return {
      isbn: existing.isbn,
      title: existing.title || 'Unbekanntes Malbuch',
      author: existing.author || 'Unbekannter Autor',
      cover_url:
        existing.cover_url ||
        'https://unsplash.com',
      publisher: existing.publisher || '',
      total_pages: existing.total_pages || 96,
    };
  }

  // Fallback-Abfrage über OpenLibrary API für neue ISBNs
  let title = `Malbuch (${isbn})`;
  let author = 'Community-Eintrag';
  let coverUrl = `https://openlibrary.org{isbn}-M.jpg`;
  let publisher = '';
  let totalPages = 96;

  try {
    const res = await fetch(`https://openlibrary.org{isbn}.json`);
    if (res.ok) {
      const bookData = await res.json();
      if (bookData.title) title = bookData.title;
      if (Array.isArray(bookData.publishers) && bookData.publishers[0]) {
        publisher = bookData.publishers[0];
      }
      if (bookData.number_of_pages) totalPages = bookData.number_of_pages;
    }
  } catch {}

  const { data: inserted } = await supabase
    .from('books')
    .insert({
      isbn,
      title,
      author,
      cover_url: coverUrl,
      publisher,
      total_pages: totalPages,
    })
    .select()
    .single();

  return {
    isbn,
    title: inserted?.title || title,
    author: inserted?.author || author,
    cover_url: inserted?.cover_url || coverUrl,
    publisher: inserted?.publisher || publisher,
    total_pages: inserted?.total_pages || totalPages,
  };
}

// 2. Bild in Supabase Storage ("artworks") hochladen
export async function uploadImageToStorage(file: File, folder: 'steps' | 'templates'): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from('artworks').upload(filePath, file);
  if (error) throw error;

  const { data } = supabase.storage.from('artworks').getPublicUrl(filePath);
  return data.publicUrl;
}
// 3. Kunstwerke aus Supabase laden (optional gefiltert nach Buch-ISBN & Seite)
export async function fetchArtworks(bookIsbn?: string, pageNumber?: number): Promise<Artwork[]> {
  let query = supabase
    .from('artworks')
    .select(`
      id,
      book_isbn,
      page_number,
      artist_name,
      created_at,
      books ( title, author, cover_url, publisher, total_pages ),
      artwork_steps ( id, stage, image_url, note, step_order, materials, created_at )
    `)
    .order('created_at', { ascending: false });

  if (bookIsbn) query = query.eq('book_isbn', bookIsbn);
  if (pageNumber) query = query.eq('page_number', pageNumber);

  const { data } = await query;
  if (!data) return [];

  return data.map((row: any) => {
    const book = Array.isArray(row.books) ? row.books[0] : row.books;
    const sortedSteps = (row.artwork_steps || []).sort(
      (a: any, b: any) => (a.step_order || 1) - (b.step_order || 1)
    );

    return {
      id: row.id,
      bookId: row.book_isbn,
      bookTitle: book?.title || `Malbuch (${row.book_isbn})`,
      bookAuthor: book?.author || 'Community',
      bookIsbn: row.book_isbn,
      bookPublisher: book?.publisher || '',
      bookTotalPages: book?.total_pages || 96,
      bookCoverUrl:
        book?.cover_url ||
        'https://unsplash.com',
      pageNumber: row.page_number,
      artistName: row.artist_name || 'Künstler',
      artistHandle: `@${(row.artist_name || 'künstler').replace(/\s+/g, '')}`,
      artistAvatar:
        'https://unsplash.com',
      likesCount: 0,
      commentsCount: 0,
      steps: sortedSteps.map((s: any, idx: number) => ({
        id: s.id,
        stepNumber: s.step_order || idx + 1,
        stageLabel: s.stage || '1. Rohversion',
        imageUrl: s.image_url,
        note: s.note || '',
        materials: Array.isArray(s.materials) ? s.materials : [],
        createdAt: 'Gerade eben',
      })),
    };
  });
}

// 4. Rohbild (unbemalte Vorlage) für eine Buchseite laden oder speichern
export async function getPageTemplate(bookIsbn: string, pageNumber: number): Promise<string | undefined> {
  const { data } = await supabase
    .from('book_pages')
    .select('template_image_url')
    .eq('book_isbn', bookIsbn)
    .eq('page_number', pageNumber)
    .maybeSingle();
  return data?.template_image_url;
}

export async function savePageTemplate(bookIsbn: string, pageNumber: number, imageUrl: string) {
  await supabase.from('book_pages').upsert(
    { book_isbn: bookIsbn, page_number: pageNumber, template_image_url: imageUrl },
    { onConflict: 'book_isbn,page_number' }
  );
}

// 5. Neues Kunstwerk + ersten WIP-Schritt speichern
export async function createNewArtworkWithStep(params: {
  bookIsbn: string;
  pageNumber: number;
  artistName: string;
  stage: string;
  imageUrl: string;
  note: string;
  materials: string[];
}) {
  const { data: artwork, error: artError } = await supabase
    .from('artworks')
    .insert({
      book_isbn: params.bookIsbn,
      page_number: params.pageNumber,
      artist_name: params.artistName || 'Künstler',
      pens_used: params.materials.join(', '),
    })
    .select()
    .single();

  if (artError || !artwork) throw artError;

  const { error: stepError } = await supabase.from('artwork_steps').insert({
    artwork_id: artwork.id,
    stage: params.stage,
    image_url: params.imageUrl,
    note: params.note,
    step_order: 1,
    materials: params.materials,
  });

  if (stepError) throw stepError;
  return artwork;
}

// 6. Weiteren WIP-Schritt an ein bestehendes Kunstwerk anhängen
export async function addWipStepToArtwork(params: {
  artworkId: string;
  stepOrder: number;
  stage: string;
  imageUrl: string;
  note: string;
  materials: string[];
}) {
  const { error } = await supabase.from('artwork_steps').insert({
    artwork_id: params.artworkId,
    stage: params.stage,
    image_url: params.imageUrl,
    note: params.note,
    step_order: params.stepOrder,
    materials: params.materials,
  });
  if (error) throw error;
}
export async function lookupBookByIsbn(rawIsbn: string): Promise<BookInfo> {
  const isbn = rawIsbn.replace(/[^0-9X]/gi, '');
  const { data: existing } = await supabase
    .from('books')
    .select('*')
    .eq('isbn', isbn)
    .maybeSingle();

  if (existing) {
    return {
      isbn: existing.isbn,
      title: existing.title || '',
      author: existing.author || '',
      cover_url: existing.cover_url || 'https://unsplash.com',
      publisher: existing.publisher || '',
      total_pages: existing.total_pages || 96,
      isNew: false,
    };
  }

  let title = '';
  let author = '';
  let coverUrl = '';
  let publisher = '';
  let totalPages = 96;

  try {
    const gRes = await fetch(`https://googleapis.com{isbn}`);
    if (gRes.ok) {
      const gData = await gRes.json();
      const info = gData.items?.[0]?.volumeInfo;
      if (info) {
        title = info.title || '';
        author = Array.isArray(info.authors) ? info.authors.join(', ') : '';
        publisher = info.publisher || '';
        totalPages = info.pageCount || 96;
        if (info.imageLinks?.thumbnail) {
          coverUrl = info.imageLinks.thumbnail.replace('http://', 'https://');
        }
      }
    }
  } catch {}

  return {
    isbn,
    title,
    author,
    cover_url: coverUrl || 'https://unsplash.com',
    publisher,
    total_pages: totalPages,
    isNew: true,
  };
}

export async function saveBookToSupabase(book: BookInfo): Promise<BookInfo> {
  const { data, error } = await supabase
    .from('books')
    .upsert(
      {
        isbn: book.isbn,
        title: book.title || `Malbuch (${book.isbn})`,
        author: book.author || 'Unbekannter Autor',
        cover_url: book.cover_url,
        publisher: book.publisher || '',
        total_pages: book.total_pages || 96,
      },
      { onConflict: 'isbn' }
    )
    .select()
    .single();

  if (error) throw error;
  return {
    isbn: data.isbn,
    title: data.title,
    author: data.author,
    cover_url: data.cover_url,
    publisher: data.publisher,
    total_pages: data.total_pages,
    isNew: false,
  };
}
export interface PageSummary {
  pageNumber: number;
  count: number;
  previewUrl: string;
}

export async function fetchAllBooks(): Promise<BookInfo[]> {
  const { data } = await supabase
    .from('books')
    .select('*')
    .order('title', { ascending: true });

  if (!data) return [];
  return data.map((b: any) => ({
    isbn: b.isbn,
    title: b.title || `Malbuch (${b.isbn})`,
    author: b.author || 'Community',
    cover_url:
      b.cover_url ||
      'https://unsplash.com',
    publisher: b.publisher || '',
    total_pages: b.total_pages || 96,
    isNew: false,
  }));
}

export interface PageSummary {
  pageNumber: number;
  count: number;
  previewUrl: string;
}

export async function fetchBookPagesOverview(bookIsbn: string): Promise<PageSummary[]> {
  const { data } = await supabase
    .from('artworks')
    .select(`
      page_number,
      artwork_steps ( image_url, step_order )
    `)
    .eq('book_isbn', bookIsbn)
    .order('page_number', { ascending: true });

  if (!data) return [];

  const map = new Map<number, PageSummary>();
  for (const row of data as any[]) {
    const steps = (row.artwork_steps || []).sort(
      (a: any, b: any) => (b.step_order || 1) - (a.step_order || 1)
    );
    const img = steps[0]?.image_url || '';
    const existing = map.get(row.page_number);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(row.page_number, {
        pageNumber: row.page_number,
        count: 1,
        previewUrl: img,
      });
    }
  }
  return Array.from(map.values());
}
export async function updateBookCover(isbn: string, coverUrl: string) {
  const { error } = await supabase
    .from('books')
    .update({ cover_url: coverUrl })
    .eq('isbn', isbn);
  if (error) throw error;
}
// 10. Profilbild (Avatar) in profiles speichern
export async function updateProfileAvatar(userId: string, avatarUrl: string) {
  const { error } = await supabase
    .from('profiles')
    .update({ avatar_url: avatarUrl })
    .eq('id', userId);
  if (error) throw error;
}
