'use client';

import React, { useState } from 'react';
import { BookInfo, saveBookToSupabase } from '@/lib/cocolorApi';

export default function BookFoundModal({
  initialBook,
  onConfirm,
  onClose,
}: {
  initialBook: BookInfo;
  onConfirm: (savedBook: BookInfo) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initialBook.title);
  const [author, setAuthor] = useState(initialBook.author);
  const [publisher, setPublisher] = useState(initialBook.publisher || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await saveBookToSupabase({
        ...initialBook,
        title: title.trim() || `Malbuch (${initialBook.isbn})`,
        author: author.trim() || 'Community-Eintrag',
        publisher: publisher.trim(),
      });
      onConfirm(saved);
    } catch (err: any) {
      alert('Konnte Buch nicht speichern: ' + (err?.message || 'Fehler'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSave}
        className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-[#0EA5E9]">
            {initialBook.isNew ? 'Neues Buch erfassen' : 'Buch im Club gefunden'}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 text-sm font-bold"
          >
            ✕
          </button>
        </div>

        <div className="flex items-center gap-3">
          <img
            src={initialBook.cover_url}
            alt="Cover"
            className="h-16 w-16 rounded-xl object-cover border border-slate-200 bg-slate-100"
          />
          <div className="text-xs text-slate-500">
            <p className="font-semibold text-slate-700">ISBN: {initialBook.isbn}</p>
            <p>Prüfe kurz Titel & Autor:</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Buchtitel *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="z. B. Mein verzauberter Garten"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Autor / Illustrator</label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="z. B. Johanna Basford"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Verlag (optional)</label>
          <input
            type="text"
            value={publisher}
            onChange={(e) => setPublisher(e.target.value)}
            placeholder="z. B. Bassermann Verlag"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[#0EA5E9] py-2.5 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-50"
        >
          {saving ? 'Wird gespeichert...' : 'Buch öffnen & speichern'}
        </button>
      </form>
    </div>
  );
}

