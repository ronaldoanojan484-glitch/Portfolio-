import React, { useState } from 'react';
import {
  Check,
  Film,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import type { AdminStatePayload, LogoSettings, MediaAsset } from '../../types/cms';
import { cmsApi } from '../../services/cmsApi';

interface Props {
  tab: 'images' | 'videos' | 'logo';
  state: AdminStatePayload;
  onUpdate: (next: AdminStatePayload) => void;
  notify: (msg: string) => void;
}

async function compressImageToDataUrl(file: File, maxWidth = 1600): Promise<{ dataUrl: string; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      if (file.type === 'image/svg+xml') {
        resolve({ dataUrl: result, width: 512, height: 512 });
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * ratio);
        const height = Math.round(img.height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: result, width: img.width, height: img.height });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/webp', 0.86);
        resolve({ dataUrl: compressed, width, height });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

async function readVideoAsDataUrl(file: File): Promise<string> {
  if (file.size > 24 * 1024 * 1024) {
    throw new Error('Video exceeds 24MB upload limit.');
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed reading video file.'));
    reader.onload = () => resolve(String(reader.result || ''));
    reader.readAsDataURL(file);
  });
}

export const AdminMediaManagers: React.FC<Props> = ({ tab, state, onUpdate, notify }) => {
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Studio');
  const [replaceId, setReplaceId] = useState('');
  const [logoDraft, setLogoDraft] = useState<LogoSettings>(state.logo);
  const [editingAsset, setEditingAsset] = useState<MediaAsset | null>(null);

  const images = state.media.filter((m) => m.type === 'image');
  const videos = state.media.filter((m) => m.type === 'video');

  const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>, targetReplaceId = '') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const { dataUrl, width, height } = await compressImageToDataUrl(file, 1600);
      const next = await cmsApi.uploadMedia({
        type: 'image',
        title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
        category,
        dataUrl,
        replaceId: targetReplaceId || replaceId || undefined,
        width,
        height,
        aspectRatio: width >= height ? '16:9' : '4:5',
      });
      onUpdate(next);
      setTitle('');
      setReplaceId('');
      notify(targetReplaceId ? 'Image replaced with version backup' : 'Image compressed & uploaded');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleVideoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await readVideoAsDataUrl(file);
      const next = await cmsApi.uploadMedia({
        type: 'video',
        title: title.trim() || file.name.replace(/\.[^.]+$/, ''),
        category: 'Video',
        dataUrl,
        autoplay: false,
        muted: true,
        loop: true,
      });
      onUpdate(next);
      setTitle('');
      notify('Video uploaded and validated');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Video upload failed');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  if (tab === 'logo') {
    return (
      <div className="space-y-5 max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Logo & Brand Mark Manager</h2>
            <p className="text-xs text-white/60">
              Secret 5-tap Admin activation remains attached automatically even if you replace the logo.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const next = await cmsApi.updateLogo(logoDraft);
                onUpdate(next);
                notify('Logo & brand mark updated');
              } catch (err) {
                notify(err instanceof Error ? err.message : 'Failed updating logo');
              } finally {
                setBusy(false);
              }
            }}
            className="min-h-[2.625rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Logo Settings</span>
          </button>
        </div>

        <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs text-white/70">
              Brand Wordmark
              <input
                type="text"
                value={logoDraft.wordmark}
                onChange={(e) => setLogoDraft({ ...logoDraft, wordmark: e.target.value })}
                className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-white/5 border border-white/15 px-3 text-sm text-white"
              />
            </label>
            <label className="text-xs text-white/70">
              Header Position & Surface
              <div className="mt-1 grid grid-cols-2 gap-2">
                <select
                  value={logoDraft.position}
                  onChange={(e) =>
                    setLogoDraft({ ...logoDraft, position: e.target.value as 'left' | 'center' })
                  }
                  className="min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-2.5 text-xs text-white"
                >
                  <option value="left">Left Aligned</option>
                  <option value="center">Center Highlight</option>
                </select>
                <select
                  value={logoDraft.backgroundStyle}
                  onChange={(e) =>
                    setLogoDraft({
                      ...logoDraft,
                      backgroundStyle: e.target.value as LogoSettings['backgroundStyle'],
                    })
                  }
                  className="min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-2.5 text-xs text-white"
                >
                  <option value="transparent">Transparent</option>
                  <option value="pill">Frosted Pill</option>
                  <option value="obsidian">Obsidian Badge</option>
                </select>
              </div>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="text-xs text-white/70">
              Light Mode Logo Image
              <select
                value={logoDraft.lightUrl}
                onChange={(e) => setLogoDraft({ ...logoDraft, lightUrl: e.target.value })}
                className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
              >
                <option value="">Default AAC Star Emblem</option>
                {images.filter((i) => i.url).map((i) => (
                  <option key={i.id} value={i.url}>
                    {i.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs text-white/70">
              Dark Mode Logo Image
              <select
                value={logoDraft.darkUrl}
                onChange={(e) => setLogoDraft({ ...logoDraft, darkUrl: e.target.value })}
                className="mt-1 w-full min-h-[2.75rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
              >
                <option value="">Default AAC Star Emblem</option>
                {images.filter((i) => i.url).map((i) => (
                  <option key={i.id} value={i.url}>
                    {i.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-center">
            <label className="text-xs text-white/70">
              Icon Size ({logoDraft.widthPx}px)
              <input
                type="range"
                min="18"
                max="48"
                value={logoDraft.widthPx}
                onChange={(e) =>
                  setLogoDraft({
                    ...logoDraft,
                    widthPx: Number(e.target.value),
                    heightPx: Number(e.target.value),
                  })
                }
                className="mt-2 w-full accent-[#cf8047]"
              />
            </label>
            <button
              type="button"
              onClick={() => setLogoDraft({ ...logoDraft, showStarMark: !logoDraft.showStarMark })}
              className={`min-h-[2.75rem] px-3 rounded-xl border text-xs font-semibold ${
                logoDraft.showStarMark
                  ? 'border-[#cf8047] bg-[#cf8047]/15 text-[#f6c9a5]'
                  : 'border-white/15 bg-white/5 text-white/60'
              }`}
            >
              {logoDraft.showStarMark ? 'Star Emblem Visible' : 'Star Emblem Hidden'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (tab === 'videos') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-white">Video Manager</h2>
            <p className="text-xs text-white/60">Upload MP4/WebM (max 24MB), configure autoplay, mute, loop & mobile fallback.</p>
          </div>
          <label className="min-h-[2.625rem] px-4 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{busy ? 'Uploading...' : 'Upload Video'}</span>
            <input type="file" accept="video/mp4,video/webm" onChange={handleVideoFile} className="sr-only" />
          </label>
        </div>

        <div className="admin-obsidian-card rounded-2xl p-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Optional title for next video upload..."
            className="w-full min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3.5 text-xs text-white"
          />
        </div>

        {videos.length === 0 ? (
          <div className="admin-obsidian-card rounded-2xl p-10 text-center text-sm text-white/55">
            <Film className="w-8 h-8 mx-auto mb-2 text-[#cf8047]" />
            No videos uploaded yet. Upload an MP4 or WebM file above.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {videos.map((v) => (
              <div key={v.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
                {v.url && (
                  <video
                    src={v.url}
                    controls
                    muted={v.muted}
                    loop={v.loop}
                    className="w-full h-44 object-cover rounded-xl bg-black"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">{v.title}</div>
                    <div className="text-xs text-white/50 tabular-nums">
                      {(v.bytes / (1024 * 1024)).toFixed(2)} MB · {v.mimeType}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const next = await cmsApi.deleteMedia(v.id);
                      onUpdate(next);
                      notify('Video removed');
                    }}
                    className="w-9 h-9 grid place-items-center rounded-xl bg-red-500/10 text-red-300 hover:bg-red-500/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['autoplay', 'muted', 'loop'] as const).map((flag) => (
                    <button
                      key={flag}
                      type="button"
                      onClick={async () => {
                        const next = await cmsApi.updateMediaMeta(v.id, { [flag]: !v[flag] });
                        onUpdate(next);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs capitalize border ${
                        v[flag]
                          ? 'border-[#cf8047] bg-[#cf8047]/20 text-[#f6c9a5]'
                          : 'border-white/15 bg-white/5 text-white/60'
                      }`}
                    >
                      {flag}: {v[flag] ? 'On' : 'Off'}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Image Manager
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-white">Image Manager</h2>
          <p className="text-xs text-white/60">
            Auto-compresses uploads to WebP, manages focal points, ALT tags in EN/TA/SI, and restores prior versions.
          </p>
        </div>
        <label className="min-h-[2.625rem] px-4 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
          <Upload className="w-4 h-4" />
          <span>{busy ? 'Processing...' : 'Upload Image'}</span>
          <input type="file" accept="image/*" onChange={(e) => handleImageFile(e)} className="sr-only" />
        </label>
      </div>

      <div className="admin-obsidian-card rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Asset Title"
          className="min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
        />
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="Category (Hero, Gallery, Product...)"
          className="min-h-[2.625rem] rounded-xl bg-white/5 border border-white/15 px-3 text-xs text-white"
        />
        <select
          value={replaceId}
          onChange={(e) => setReplaceId(e.target.value)}
          className="min-h-[2.625rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-xs text-white"
        >
          <option value="">Upload as New Image</option>
          {images.map((m) => (
            <option key={m.id} value={m.id}>
              Replace Existing: {m.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {images.map((img) => (
          <div key={img.id} className="admin-obsidian-card rounded-2xl p-4 space-y-3">
            <div className="h-40 rounded-xl bg-black/50 border border-white/10 overflow-hidden grid place-items-center">
              {img.url ? (
                <img
                  src={img.url}
                  alt={img.alt.en}
                  style={{ objectPosition: `${img.focalX}% ${img.focalY}%` }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center text-xs text-white/45 p-4">
                  <ImageIcon className="w-6 h-6 mx-auto mb-1 text-[#cf8047]" />
                  Bundled Hero Asset ({img.aspectRatio})
                </div>
              )}
            </div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">{img.title}</div>
                <div className="text-[0.72rem] text-white/55 tabular-nums">
                  v{img.currentVersion} · {img.width}×{img.height} · {Math.round(img.bytes / 1024)} KB
                </div>
              </div>
              <div className="flex items-center gap-1">
                <label
                  className="w-8 h-8 grid place-items-center rounded-lg bg-white/5 hover:bg-white/15 text-white/80 cursor-pointer"
                  title="Replace image"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFile(e, img.id)}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setEditingAsset(img)}
                  className="px-2.5 h-8 rounded-lg bg-[#cf8047]/20 text-[#f6c9a5] text-xs font-semibold"
                >
                  Edit
                </button>
                {img.id !== 'media_hero_studio' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const next = await cmsApi.deleteMedia(img.id);
                      onUpdate(next);
                      notify('Image deleted');
                    }}
                    className="w-8 h-8 grid place-items-center rounded-lg bg-red-500/10 text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editingAsset && (
        <div className="admin-obsidian-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white">
              Crop, Focal Point & ALT Metadata — {editingAsset.title}
            </h3>
            <button
              type="button"
              onClick={() => setEditingAsset(null)}
              className="text-xs text-white/60 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-white/70">
            <label>
              Aspect Ratio Preset
              <select
                value={editingAsset.aspectRatio}
                onChange={(e) =>
                  setEditingAsset({ ...editingAsset, aspectRatio: e.target.value })
                }
                className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-[#0a0a0a] border border-white/15 px-3 text-white"
              >
                <option value="16:9">16:9 Widescreen</option>
                <option value="4:3">4:3 Editorial</option>
                <option value="1:1">1:1 Square</option>
                <option value="4:5">4:5 Portrait</option>
              </select>
            </label>
            <label>
              Focal Point X ({editingAsset.focalX}%)
              <input
                type="range"
                min="0"
                max="100"
                value={editingAsset.focalX}
                onChange={(e) =>
                  setEditingAsset({ ...editingAsset, focalX: Number(e.target.value) })
                }
                className="mt-3 w-full accent-[#cf8047]"
              />
            </label>
            <label>
              Focal Point Y ({editingAsset.focalY}%)
              <input
                type="range"
                min="0"
                max="100"
                value={editingAsset.focalY}
                onChange={(e) =>
                  setEditingAsset({ ...editingAsset, focalY: Number(e.target.value) })
                }
                className="mt-3 w-full accent-[#cf8047]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-white/70">
            {(['en', 'ta', 'si'] as const).map((l) => (
              <label key={l}>
                ALT ({l.toUpperCase()})
                <input
                  type="text"
                  value={editingAsset.alt[l]}
                  onChange={(e) =>
                    setEditingAsset({
                      ...editingAsset,
                      alt: { ...editingAsset.alt, [l]: e.target.value },
                    })
                  }
                  className="mt-1 w-full min-h-[2.5rem] rounded-xl bg-white/5 border border-white/15 px-3 text-white"
                />
              </label>
            ))}
          </div>

          {editingAsset.versions.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-white/60">Restore prior version:</span>
              {editingAsset.versions.map((v) => (
                <button
                  key={v.version}
                  type="button"
                  onClick={async () => {
                    const next = await cmsApi.updateMediaMeta(editingAsset.id, {
                      restoreVersion: v.version,
                    });
                    onUpdate(next);
                    setEditingAsset(null);
                    notify(`Restored image v${v.version}`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/15 text-white/80 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>v{v.version}</span>
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={async () => {
              const next = await cmsApi.updateMediaMeta(editingAsset.id, editingAsset);
              onUpdate(next);
              setEditingAsset(null);
              notify('Image metadata saved');
            }}
            className="min-h-[2.5rem] px-5 rounded-full accent-glow-btn text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Metadata</span>
          </button>
        </div>
      )}
    </div>
  );
};
