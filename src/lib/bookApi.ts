export interface BookInfo {
  isbn: string;
  title: string;
  author: string;
  cover_url: string | null;
}

export async function fetchBookByIsbn(rawIsbn: string): Promise<BookInfo> {
  const isbn = rawIsbn.replace(/[^0-9X]/gi, '');

  try {
    const res = await fetch(
      `https://openlibrary.org{isbn}&format=json&jscmd=data`
    );
    const data = await res.json();
    const book = data[`ISBN:${isbn}`];

    if (book) {
      return {
        isbn,
        title: book.title || `Ausmalbuch (${isbn})`,
        author: book.authors?.[0]?.name || 'Unbekannter Künstler',
        cover_url: book.cover?.medium || book.cover?.large || null,
      };
    }
  } catch (e) {
    console.error('OpenLibrary Fehler:', e);
  }

  try {
    const res = await fetch(
      `https://googleapis.com{isbn}`
    );
    const data = await res.json();
    const info = data.items?.[0]?.volumeInfo;

    if (info) {
      return {
        isbn,
        title: info.title || `Ausmalbuch (${isbn})`,
        author: info.authors?.[0] || 'Unbekannter Künstler',
        cover_url: info.imageLinks?.thumbnail?.replace('http:', 'https:') || null,
      };
    }
  } catch (e) {
    console.error('Google Books Fehler:', e);
  }

  return {
    isbn,
    title: `Mein Ausmalbuch (${isbn})`,
    author: 'Community-Eintrag',
    cover_url: null,
  };
}
