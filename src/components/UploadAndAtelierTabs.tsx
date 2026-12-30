'use client';

import React, { useState } from 'react';
import { Artwork } from '@/types/cocolor';

export function UploadTab({ onOpenScanner }: { onOpenScanner: () => void }) {
  const [uploadMode, setUploadMode] = useState<'new' | 'wip'>('new');
  const [materialInput, setMaterialInput] = useState('');

  return (
    <div className="p-4">
      <h2 className="text-lg font-extrabold text-slate-900 mb-4">Werk teilen</h2>

      <div className="grid grid-cols-2 rounded-xl bg-slate-200/70 p-1 mb-5">
        <button
          onClick={() => setUploadMode('new')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            uploadMode === 'new' ? 'bg-white text-[#0EA5E9] shadow-2xs' : 'text-slate-600'
          }`}
        >
          Neues Bild starten
        </button>
        <button
          onClick={() => setUploadMode('wip')}
          className={`rounded-lg py-2 text-xs font-semibold transition ${
            uploadMode === 'wip' ? 'bg-white text-[#F97316] shadow-2xs' : 'text-slate-600'
          }`}
        >
          + WIP-Schritt anhängen
        </button>
      </div>

      <div className="space-y-4 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
        {uploadMode === 'new' ? (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Buch auswählen oder ISBN scannen
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Buchtitel oder ISBN..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
              />
              <button
                onClick={onOpenScanner}
                className="rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#0EA5E9] border border-sky-200 hover:bg-sky-100"
              >
                📷 Scan
              </button>
            </div>
          </div>
        ) : (
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Bestehendes Werk wählen
            </label>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white">
              <option>Secret Garden • Seite 24 (aktuell Schritt 3)</option>
            </select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Buchseite</label>
            <input
              type="number"
              defaultValue={24}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Mal-Stufe</label>
            <select className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white">
              <option>1. Rohversion</option>
              <option>2. In Arbeit</option>
              <option>3. Überarbeitet</option>
              <option>4. Final</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Malmaterial</label>
          <input
            type="text"
            value={materialInput}
            onChange={(e) => setMaterialInput(e.target.value)}
            placeholder="z. B. Polychromos, Ohuhu Marker, Gelstift..."
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Notiz zum Schritt</label>
          <textarea
            rows={2}
            placeholder="Welche Farben oder Techniken hast du genutzt?"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#0EA5E9] focus:outline-none"
          />
        </div>

        <button className="w-full rounded-xl bg-[#F97316] py-3 text-sm font-bold text-white shadow-sm hover:bg-orange-600 transition">
          Bild hochladen
        </button>
      </div>
    </div>
  );
}

export function AtelierTab({ artworks }: { artworks: Artwork[] }) {
  const materials = [
    'Faber-Castell Polychromos',
    'Prismacolor Premier',
    'Caran d’Ache Blender',
    'Sakura Gelly Roll',
  ];

  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center gap-3.5 bg-white p-4 rounded-2xl border border-slate-200/80">
        <img
          src="https://unsplash.com"
          alt="Profil"
          className="h-16 w-16 rounded-full object-cover border-2 border-[#0EA5E9]"
        />
        <div className="flex-1">
          <h2 className="text-base font-extrabold text-slate-900">Katja M.</h2>
          <p className="text-xs text-slate-500">@ColoringKatja</p>
          <div className="flex gap-4 mt-2 text-xs text-slate-600">
            <span><strong className="text-slate-900">12</strong> Werke</span>
            <span><strong className="text-slate-900">8</strong> Bücher</span>
            <span><strong className="text-slate-900">145</strong> Follower</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
          Malmaterial
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {materials.map((item) => (
            <span
              key={item}
              className="rounded-full bg-sky-50 border border-sky-100 px-3 py-1 text-xs font-medium text-sky-700"
            >
              ✏️ {item}
            </span>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
          Meine Galerie
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          {artworks.map((art) => {
            const latest = art.steps[art.steps.length - 1];
            return (
              <div
                key={art.id}
                className="aspect-square overflow-hidden rounded-xl bg-white border border-slate-200/80"
              >
                <img src={latest.imageUrl} alt={art.bookTitle} className="h-full w-full object-cover" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
