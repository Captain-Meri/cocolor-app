'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  Heart,
  MessageCircle,
  BookOpen,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { BookInfo } from '@/lib/bookApi';

interface Step {
  id: string;
  stage: 'rohversion' | 'zwischenstand' | 'ueberarbeitet' | 'final';
  image_url: string;
  note: string | null;
  step_order: number;
}

interface Comment {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

interface Artwork {
  id: string;
  artist_name: string;
  pens_used: string | null;
  wants_feedback: boolean;
  artwork_steps: Step[];
  comments: Comment[];
}

const STAGE_LABELS: Record<Step['stage'], { label: string; color: string }> = {
  rohversion: { label: 'Rohversion', color: 'bg-slate-100 text-slate-700' },
  zwischenstand: { label: 'In Arbeit (WIP)', color: 'bg-sky-100 text-sky-700' },
  ueberarbeitet: { label: 'Überarbeitet', color: 'bg-amber-100 text-amber-800' },
  final: { label: 'Final ✨', color: 'bg-orange-100 text-orange-700' },
};

export default function BookPage({ params }: { params: Promise<{ isbn: string }> }) {
  const { isbn } = use(params);
  const router = useRouter();

  const [book, setBook] = useState<BookInfo | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [activeStepIdx, setActiveStepIdx] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  // Upload Modal State
  const [showUpload, setShowUpload] = useState(false);
  const [targetArtworkId, setTargetArtworkId] = useState<string | null>(null);
  const [artistName, setArtistName] = useState('');
  const [pensUsed, setPensUsed] = useState('');
  const [stage, setStage] = useState<Step['stage']>('zwischenstand');
  const [note, setNote] = useState('');
  const [wantsFeedback, setWantsFeedback] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  // Kommentar Input State
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    supabase
      .from('books')
      .select('*')
      .eq('isbn', isbn)
      .single()
.then(({ data }) => {
if (data) setBook(data);
});
}, [isbn]);
async function loadArtworks() {
setLoading(true);
const { data } = await supabase
.from('artworks')
.select(', artwork_steps(), comments(*)')
.eq('book_isbn', isbn)
.eq('page_number', pageNumber)
.order('created_at', { ascending: false });
if (data) {
const sorted = data.map((art: Artwork) => ({
...art,
artwork_steps: [...(art.artwork_steps || [])].sort(
(a, b) => a.step_order - b.step_order
),
comments: [...(art.comments || [])].sort(
(a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
),
}));
setArtworks(sorted);
// Standardmäßig neuesten Schritt anzeigen
const initialIndices: Record<string, number> = {};
sorted.forEach((art: Artwork) => {
initialIndices[art.id] = Math.max(0, art.artwork_steps.length - 1);
});
setActiveStepIdx(initialIndices);
}
setLoading(false);
}
useEffect(() => {
loadArtworks();
}, [isbn, pageNumber]);
async function handleUpload(e: React.FormEvent) {
e.preventDefault();
if (!file) return;
setUploading(true);
try {
const ext = file.name.split('.').pop() || 'jpg';
const filePath = ${isbn}/page-${pageNumber}/${Date.now()}.${ext};
const { error: uploadError } = await supabase.storage
.from('artworks')
.upload(filePath, file);
if (uploadError) throw uploadError;
const { data: publicUrlData } = supabase.storage
.from('artworks')
.getPublicUrl(filePath);
let artworkId = targetArtworkId;
let nextOrder = 1;
if (!artworkId) {
const { data: newArt, error: artError } = await supabase
.from('artworks')
.insert([
{
book_isbn: isbn,
page_number: pageNumber,
artist_name: artistName.trim() || 'Coloring Fan',
pens_used: pensUsed.trim() || null,
wants_feedback: wantsFeedback,
},
])
.select()
.single();
if (artError) throw artError;
artworkId = newArt.id;
} else {
const existingArt = artworks.find((a) => a.id === artworkId);
nextOrder = (existingArt?.artwork_steps.length || 0) + 1;
}
await supabase.from('artwork_steps').insert([
{
artwork_id: artworkId,
stage,
image_url: publicUrlData.publicUrl,
note: note.trim() || null,
step_order: nextOrder,
},
]);
setShowUpload(false);
setTargetArtworkId(null);
setFile(null);
setNote('');
await loadArtworks();
} catch (err) {
alert('Fehler beim Hochladen. Bitte prüfe deine Supabase-Einstellungen.');
console.error(err);
} finally {
setUploading(false);
}
}
async function handleAddComment(artworkId: string) {
const text = commentInputs[artworkId]?.trim();
if (!text) return;
await supabase.from('comments').insert([
{
artwork_id: artworkId,
author_name: 'Club-Mitglied',
content: text,
},
]);
setCommentInputs((prev) => ({ ...prev, [artworkId]: '' }));
await loadArtworks();
}
return (

{/* Kompakter Buch-Header mit Mini-Cover als visuellem Ankerpunkt */}
<button
onClick={() => router.push('/')}
className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
>

{book?.cover_url ? (

) : (



)}
{book?.title || Ausmalbuch (${isbn})}
{book?.author || ISBN ${isbn}}
{/* Schnelle Seiten-Navigation (← Vorherige | Seite X | Nächste →) */}


<button
onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
disabled={pageNumber <= 1}
className="flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200 disabled:opacity-40"
>

Vorherige
Gezählte Seite
<input
type="number"
min={1}
value={pageNumber}
onChange={(e) => setPageNumber(Math.max(1, parseInt(e.target.value) || 1))}
className="w-14 rounded-lg border border-sky-200 bg-white py-1 text-center text-sm font-bold text-sky-600"
/>
<button
onClick={() => setPageNumber((p) => p + 1)}
className="flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm border border-slate-200"
>
Nächste




{/* Galerie der Ausmal-Varianten auf dieser Seite */}



Varianten auf Seite {pageNumber} ({artworks.length})

<button
onClick={() => {
setTargetArtworkId(null);
setShowUpload(true);
}}
className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-sky-500 to-orange-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
>

Mein Bild teilen

{loading ? (
Lade Seite {pageNumber}...
) : artworks.length === 0 ? (

Noch kein Bild auf Seite {pageNumber}
Falls du dich um 1–2 Seiten verzählt hast, blättere oben kurz vor oder zurück – oder mach hier den Anfang!
) : (
artworks.map((art) => {
const currentIdx = activeStepIdx[art.id] ?? 0;
const currentStep = art.artwork_steps[currentIdx];
return (

{/* Künstler & Feedback-Badge */}

{art.artist_name}
{art.pens_used && (
Stifte: {art.pens_used}
)}

{art.wants_feedback && (

💬 Tipps willkommen

)}
{/* Bild des gewählten Fortschritts-Schritts */}
{currentStep && (

<img
src={currentStep.image_url}
alt={Schritt ${currentIdx + 1}}
className="max-h-[460px] w-full object-contain mx-auto"
/>
<span
className={absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${ STAGE_LABELS[currentStep.stage].color }}
>
{STAGE_LABELS[currentStep.stage].label}


)}
{/* Malprozess-Timeline (Zwischenschritte wechseln & neuen Schritt ergänzen) */}



{art.artwork_steps.map((s, idx) => (
<button
key={s.id}
onClick={() =>
setActiveStepIdx((prev) => ({ ...prev, [art.id]: idx }))
}
className={rounded-lg px-2.5 py-1 text-xs font-semibold transition ${ idx === currentIdx ? 'bg-sky-500 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100' }}
>
{idx + 1}. {STAGE_LABELS[s.stage].label}

))}
<button
onClick={() => {
setTargetArtworkId(art.id);
setShowUpload(true);
}}
className="text-xs font-bold text-orange-600 hover:underline"
>
+ Update hochladen

{currentStep?.note && (
„{currentStep.note}“
)}
{/* Kommentare */}

{art.comments.map((c) => (

{c.author_name}: 
{c.content}

))}
<input
type="text"
value={commentInputs[art.id] || ''}
onChange={(e) =>
setCommentInputs((prev) => ({
...prev,
[art.id]: e.target.value,
}))
}
placeholder="Farb-Tipp oder Lob dalassen..."
className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-sky-400 focus:outline-none"
/>
<button
onClick={() => handleAddComment(art.id)}
className="rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600"
>
Senden




);
})
)}
{/* Upload Modal */}
{showUpload && (




{targetArtworkId
? 'Neuen Fortschritt hinzufügen'
: Bild für Seite ${pageNumber} hochladen}

<button
type="button"
onClick={() => setShowUpload(false)}
className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
>


{!targetArtworkId && (
<>
Dein Name / Kürzel
<input
type="text"
value={artistName}
onChange={(e) => setArtistName(e.target.value)}
placeholder="z.B. Sarah"
className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
/>

Verwendete Stifte / Farben (optional)
<input
type="text"
value={pensUsed}
onChange={(e) => setPensUsed(e.target.value)}
placeholder="z.B. Polychromos, Alkoholmarker..."
className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
/>

</>
)}
Aktueller Stand (Malprozess)
<select
value={stage}
onChange={(e) => setStage(e.target.value as Step['stage'])}
className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
>
1. Rohversion / Erste Farbschicht
2. In Arbeit (Zwischenstand)
3. Überarbeitet / Verfeinert
4. Final ✨

Notiz zum Stand (optional)
<input
type="text"
value={note}
onChange={(e) => setNote(e.target.value)}
placeholder="z.B. Überlege noch, wie ich den Hintergrund mache..."
className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
/>
{!targetArtworkId && (
)}
Foto auswählen / aufnehmen
<input
type="file"
accept="image/*"
required
onChange={(e) => setFile(e.target.files?.[0] || null)}
className="w-full text-xs text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-sky-50 file:px-4 file:py-2 file:font-semibold file:text-sky-600"
/>
<button
type="submit"
disabled={uploading || !file}
className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-orange-500 py-3 text-sm font-bold text-white shadow disabled:opacity-50"
>

{uploading ? 'Wird hochgeladen...' : 'Jetzt im Club teilen'}



)}

);
}
