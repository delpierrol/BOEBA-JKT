import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  ExternalLink,
  Image as ImageIcon,
  Loader2,
  RotateCcw,
  Upload,
  Wrench,
} from 'lucide-react';
import { DEFAULT_MAINTENANCE_CONFIG } from '@/lib/maintenance';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export default function MaintenanceSettingsTab({ config, onChange }) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const update = (patch) => {
    onChange({ ...config, ...patch });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setUploadError('Hanya file JPG, PNG, atau WebP yang diperbolehkan.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Ukuran gambar maksimal 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        setIsUploading(true);
        const dataUrl = ev.target?.result;
        const res = await base44.uploads.uploadMaintenanceImage(dataUrl);
        update({
          image_url: res.url,
          mode: config.mode === 'default' ? 'image_only' : config.mode,
        });
      } catch (err) {
        setUploadError(err.message || 'Gagal mengunggah gambar.');
      } finally {
        setIsUploading(false);
        e.target.value = '';
      }
    };
    reader.readAsDataURL(file);
  };

  const handleResetImage = async () => {
    setUploadError('');
    try {
      setIsUploading(true);
      await base44.uploads.deleteMaintenanceImage();
    } catch {
      // Ignore if file already missing
    } finally {
      setIsUploading(false);
      update({ image_url: null, mode: 'default' });
    }
  };

  const modes = [
    {
      id: 'default',
      title: 'Default Banner',
      desc: '"A New Concept, Coming Soon"',
    },
    {
      id: 'image_only',
      title: 'Custom Poster',
      desc: 'Gambar upload tanpa teks overlay',
    },
    {
      id: 'image_with_text',
      title: 'Image + Text',
      desc: 'Gambar background + teks',
    },
  ];

  return (
    <div className="space-y-4 py-4">
      {/* Master Toggle */}
      <div className="flex items-start justify-between gap-4 p-4 border rounded-lg bg-amber-50/70 border-amber-200">
        <div className="flex items-start gap-3">
          <Checkbox
            id="maintenance-enabled"
            checked={Boolean(config.enabled)}
            onCheckedChange={(checked) => update({ enabled: Boolean(checked) })}
            className="mt-1"
          />
          <div>
            <div className="flex items-center gap-2">
              <Label htmlFor="maintenance-enabled" className="text-sm font-semibold text-gray-900 cursor-pointer flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-amber-600" />
                Aktifkan Maintenance / Coming Soon Mode
              </Label>
              <Badge
                className={
                  config.enabled
                    ? 'bg-amber-100 text-amber-800 border-amber-300'
                    : 'bg-green-100 text-green-800 border-green-300'
                }
              >
                {config.enabled ? 'MAINTENANCE ON' : 'SITE LIVE'}
              </Badge>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Saat dicentang dan disimpan, pengunjung publik melihat halaman Coming Soon. Admin &amp; Staff tetap bisa mengakses /login, /Dashboard, /CheckIn, dan /QRScanner.
            </p>
          </div>
        </div>
      </div>

      {/* Display Mode Selector */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Mode Tampilan
        </Label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {modes.map((m) => {
            const active = config.mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => update({ mode: m.id })}
                className={`p-3 rounded-lg border text-left transition-all ${
                  active
                    ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-500'
                    : 'border-gray-200 hover:border-teal-300 bg-white'
                }`}
              >
                <p className="text-xs font-semibold text-gray-900">{m.title}</p>
                <p className="text-[11px] text-gray-500 mt-0.5">{m.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Image Upload */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Upload Tampilan Kustom (JPG, PNG, WebP — Maks 5MB)
        </Label>

        {uploadError && (
          <Alert variant="destructive">
            <AlertDescription className="text-xs">{uploadError}</AlertDescription>
          </Alert>
        )}

        <div className="p-4 border border-dashed border-gray-300 rounded-lg bg-gray-50 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium cursor-pointer transition-colors">
              {isUploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              {isUploading ? 'Mengunggah...' : 'Pilih Gambar'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                disabled={isUploading}
                className="hidden"
              />
            </label>

            {config.image_url && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetImage}
                disabled={isUploading}
                className="text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Hapus &amp; Kembali ke Default
              </Button>
            )}
          </div>

          {config.image_url ? (
            <div className="space-y-2">
              <div className="relative h-36 w-full rounded-md overflow-hidden bg-[#16171c] border">
                <img
                  src={config.image_url}
                  alt="Maintenance Preview"
                  className={`w-full h-full ${
                    config.image_fit === 'cover' ? 'object-cover' : 'object-contain'
                  }`}
                />
              </div>
              {config.mode === 'image_only' && (
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-gray-600 font-medium">Posisi Gambar:</span>
                  <button
                    type="button"
                    onClick={() => update({ image_fit: 'contain' })}
                    className={`px-2.5 py-1 rounded border ${
                      config.image_fit !== 'cover'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    Poster Utuh (Contain)
                  </button>
                  <button
                    type="button"
                    onClick={() => update({ image_fit: 'cover' })}
                    className={`px-2.5 py-1 rounded border ${
                      config.image_fit === 'cover'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-gray-700 border-gray-300'
                    }`}
                  >
                    Layar Penuh (Cover)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-gray-500 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" />
              Belum ada gambar kustom (menggunakan tampilan default &quot;A NEW CONCEPT, COMING SOON&quot;).
            </p>
          )}
        </div>
      </div>

      {/* Text Customization (for default & image_with_text modes) */}
      {config.mode !== 'image_only' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="space-y-1.5">
            <Label htmlFor="maint-headline" className="text-xs font-medium">
              Headline Utama
            </Label>
            <Textarea
              id="maint-headline"
              rows={2}
              value={config.headline ?? DEFAULT_MAINTENANCE_CONFIG.headline}
              onChange={(e) => update({ headline: e.target.value })}
              className="text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="maint-script" className="text-xs font-medium">
              Teks Script / Subjudul
            </Label>
            <Input
              id="maint-script"
              value={config.script_text ?? DEFAULT_MAINTENANCE_CONFIG.script_text}
              onChange={(e) => update({ script_text: e.target.value })}
              className="text-xs"
            />
            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                id="maint-show-contact"
                checked={Boolean(config.show_contact)}
                onCheckedChange={(checked) => update({ show_contact: Boolean(checked) })}
              />
              <Label htmlFor="maint-show-contact" className="text-xs cursor-pointer">
                Tampilkan tombol WhatsApp &amp; Lokasi
              </Label>
            </div>
          </div>
        </div>
      )}

      {/* Preview Full Page Link */}
      <div className="pt-2 border-t flex items-center justify-between">
        <p className="text-[11px] text-gray-500">
          Klik <strong>Save Settings</strong> di bawah untuk menerapkan perubahan ke publik.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => window.open('/maintenance-preview', '_blank', 'noopener,noreferrer')}
          className="text-xs"
        >
          <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
          Preview Full Page
        </Button>
      </div>
    </div>
  );
}
