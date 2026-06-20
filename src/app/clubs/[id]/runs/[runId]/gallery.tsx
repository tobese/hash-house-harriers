"use client";

import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

export function PhotoGallery({
  runId,
  clubId,
  photos,
  isAdmin,
}: {
  runId: string;
  clubId: string;
  photos: { id: string; url: string; caption: string | null }[];
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const captionRef = useRef<HTMLInputElement>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file || uploading) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      if (captionRef.current?.value) {
        formData.append("caption", captionRef.current.value);
      }
      await fetch(`/api/clubs/${clubId}/runs/${runId}/photos`, {
        method: "POST",
        body: formData,
      });
      setShowUpload(false);
      if (fileRef.current) fileRef.current.value = "";
      if (captionRef.current) captionRef.current.value = "";
      router.refresh();
    } catch {
      // silently fail
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(photoId: string) {
    await fetch(`/api/clubs/${clubId}/runs/${runId}/photos`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId }),
    });
    router.refresh();
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">
          Photos ({photos.length})
        </h2>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowUpload(!showUpload)}
            className="text-sm font-medium text-hash hover:text-hash-dark"
          >
            {showUpload ? "Cancel" : "Add Photo"}
          </button>
        )}
      </div>

      {showUpload && isAdmin && (
        <form onSubmit={handleUpload} className="mt-3 flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div>
            <label className="block text-xs font-medium text-slate-500">Image</label>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              required
              className="mt-1 text-sm file:mr-2 file:rounded file:border-0 file:bg-hash file:px-3 file:py-1 file:text-xs file:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500">Caption</label>
            <input
              ref={captionRef}
              type="text"
              placeholder="Optional caption"
              className="mt-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="rounded-lg bg-hash px-4 py-2 text-sm font-medium text-white hover:bg-hash-dark disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Upload"}
          </button>
        </form>
      )}

      {photos.length === 0 ? (
        <p className="mt-3 text-sm text-slate-400">No photos yet</p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative">
              <div className="aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <img
                  src={photo.url}
                  alt={photo.caption ?? "Run photo"}
                  className="h-full w-full object-cover"
                />
              </div>
              {photo.caption && (
                <p className="mt-1 text-xs text-slate-500">{photo.caption}</p>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => handleDelete(photo.id)}
                  className="absolute right-1 top-1 rounded bg-white/80 px-1.5 py-0.5 text-xs text-red-600 opacity-0 transition hover:bg-white group-hover:opacity-100"
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
