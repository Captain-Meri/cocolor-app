'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Artwork } from '@/types/cocolor';

export interface UserProfile {
  id: string;
  email: string;
  username: string;
  display_name: string;
}

export default function AuthAndAtelier({
  profile,
  onProfileChange,
  artworks,
}: {
  profile: UserProfile | null;
  onProfileChange: (p: UserProfile | null) => void;
  artworks: Artwork[];
}) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          const handle = '@' + (displayName || email.split('@')[0]).replace(/[^a-zA-Z0-9]/g, '');
          const newProf = {
            id: data.user.id,
            username: handle,
            display_name: displayName || email.split('@')[0],
          };
          await supabase.from('profiles').upsert(newProf);
          onProfileChange({ ...newProf, email });
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        if (data.user) {
          const { data: prof } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();
          onProfileChange({
            id: data.user.id,
            email: data.user.email || email,
            username: prof?.username || '@' + email.split('@')[0],
            display_name: prof?.display_name || email.split('@')[0],
          });
        }
      }
    } catch (err: any) {
      alert('Login-Fehler: ' + (err?.message || 'Bitte Daten prüfen'));
    } finally {
      setLoading(false);
    }
  };

   if (!profile) {
    return (
      <div className="p-4">
        <div className="rounded-2xl bg-white p-5 border border-slate-200/80 shadow-2xs">
          {/* Klarer Umschalter oben */}
          <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-4">
            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                !isRegister ? 'bg-white text-[#0EA5E9] shadow-2xs' : 'text-slate-500'
              }`}
            >
              Anmelden
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className={`rounded-lg py-2 text-xs font-bold transition ${
                isRegister ? 'bg-white text-[#F97316] shadow-2xs' : 'text-slate-500'
              }`}
            >
              Neu registrieren
            </button>
          </div>

          <form onSubmit={handleAuth} className="space-y-3">
            {isRegister && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Künstlername *</label>
                <input
                  type="text"
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="z. B. Katja M."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">E-Mail *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@beispiel.de"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Passwort *</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#0EA5E9] py-2.5 text-sm font-bold text-white"
            >
              {loading ? 'Bitte warten...' : isRegister ? 'Konto erstellen' : 'Einloggen'}
            </button>
          </form>
        </div>
      </div>
    );
  }


  const myArtworks = artworks.filter(
    (a) => a.artistName === profile.display_name || a.artistHandle === profile.username
  );

  return (
    <div className="p-4 space-y-5">
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">{profile.display_name}</h2>
          <p className="text-xs text-slate-500">{profile.username}</p>
          <p className="text-xs text-slate-600 mt-1"><strong>{myArtworks.length}</strong> eigene Werke</p>
        </div>
        <button
          onClick={async () => { await supabase.auth.signOut(); onProfileChange(null); }}
          className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600"
        >
          Abmelden
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {myArtworks.map((art) => {
          const latest = art.steps[art.steps.length - 1];
          if (!latest) return null;
          return (
            <div key={art.id} className="aspect-square overflow-hidden rounded-xl bg-white border border-slate-200">
              <img src={latest.imageUrl} alt={art.bookTitle} className="h-full w-full object-cover" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

