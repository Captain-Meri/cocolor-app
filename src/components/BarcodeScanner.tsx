'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, X } from 'lucide-react';

interface BarcodeScannerProps {
  onScanSuccess: (isbn: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScanSuccess, onClose }: BarcodeScannerProps) {
  const [error, setError] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const scanner = new Html5Qrcode('reader');
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 260, height: 140 } },
        (decodedText) => {
          scanner.stop().then(() => {
            onScanSuccess(decodedText);
          });
        },
        () => {}
      )
      .catch(() => {
        setError('Kamera konnte nicht gestartet werden. Bitte Kamerazugriff erlauben oder ISBN manuell eingeben.');
      });

    return () => {
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, [onScanSuccess]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sky-600 font-semibold">
            <Camera className="h-5 w-5" />
            <span>ISBN-Barcode scannen</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div id="reader" className="overflow-hidden rounded-xl bg-slate-900" />

        {error && (
          <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-orange-700">
            {error}
          </p>
        )}

        <p className="mt-3 text-center text-xs text-slate-500">
          Halte die Kamera ruhig über den Strichcode auf der Rückseite deines Ausmalbuchs.
        </p>
      </div>
    </div>
  );
}
