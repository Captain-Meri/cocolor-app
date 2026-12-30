export interface WipStep {
  id: string;
  stepNumber: number;
  stageLabel: '1. Rohversion' | '2. In Arbeit' | '3. Überarbeitet' | '4. Final';
  imageUrl: string;
  note: string;
  materials: string[];
  createdAt: string;
}

export interface Artwork {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  bookIsbn: string;
  bookPublisher?: string;
  bookTotalPages?: number;
  bookCoverUrl: string;
  pageNumber: number;
  pageTemplateUrl?: string;
  artistName: string;
  artistHandle: string;
  artistAvatar: string;
  likesCount: number;
  isLiked?: boolean;
  commentsCount: number;
  steps: WipStep[];
}
