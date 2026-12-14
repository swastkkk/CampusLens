import { API_URL } from '../config';
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Images,
  Sparkles,
  RefreshCw,
  X,
  Eye,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";


export default function Gallery() {
  const [images, setImages] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchImages = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/images?limit=100`);

      if (!response.ok) {
        throw new Error("Could not load gallery images.");
      }

      const data = await response.json();
      setImages(data.images || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const filteredImages = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return images;

    return images.filter((image) => {
      const filename = image.filename?.toLowerCase() || "";
      const labels = (image.labels || [])
        .map((label) => label.name)
        .join(" ")
        .toLowerCase();

      return filename.includes(query) || labels.includes(query);
    });
  }, [images, search]);

  const completedCount = images.filter(
    (image) => image.status === "completed"
  ).length;

  const totalLabels = images.reduce(
    (total, image) => total + (image.labels?.length || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Date unavailable";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#090d18] px-4 py-6 text-white sm:px-6 lg:px-9 lg:py-9">

      {/* HEADER */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Sparkles size={16} />
            EVENTVISION AI / MEDIA LIBRARY
          </div>

          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Photo Gallery
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Discover, organize and explore your event photographs.
          </p>
        </div>

        <button
          onClick={fetchImages}
          disabled={loading}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Gallery
        </button>
      </div>

      {/* STATISTICS */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Images size={21} />}
          title="Total Images"
          value={images.length}
          color="blue"
        />

        <StatCard
          icon={<CheckCircle2 size={21} />}
          title="Processed Images"
          value={completedCount}
          color="green"
        />

        <StatCard
          icon={<Sparkles size={21} />}
          title="AI Labels Detected"
          value={totalLabels}
          color="purple"
        />
      </div>

      {/* SEARCH */}
      <div className="mb-6 rounded-2xl border border-white/10 bg-[#111827] p-4">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search photos by filename or AI labels..."
            className="w-full rounded-xl border border-white/10 bg-[#090d18] py-3.5 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
          <Sparkles size={13} className="text-violet-400" />
          Search using filenames or detected AI labels.
        </div>
      </div>

      {/* GALLERY HEADING */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">All Photographs</h2>
          <p className="mt-1 text-xs text-slate-500">
            {filteredImages.length} images found
          </p>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* LOADING */}
      {loading && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-[#111827]"
            >
              <div className="aspect-[4/3] bg-white/5" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 rounded bg-white/10" />
                <div className="h-3 w-1/2 rounded bg-white/10" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* IMAGE GRID */}
      {!loading && !error && filteredImages.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredImages.map((image) => (
            <div
              key={image.imageId}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#111827] transition duration-300 hover:-translate-y-1 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-950/30"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#080c15]">
                {image.imageUrl ? (
                  <img
                    src={image.imageUrl}
                    alt={image.filename || "Event photograph"}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-slate-600">
                    <ImageIcon size={40} />
                  </div>
                )}

                <div className="absolute left-3 top-3">
                  <span className="rounded-full border border-emerald-400/20 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-300 backdrop-blur-md">
                    {image.status || "Unknown"}
                  </span>
                </div>

                <button
                  onClick={() => setSelectedImage(image)}
                  className="absolute bottom-3 right-3 flex items-center gap-2 rounded-xl bg-black/70 px-3 py-2 text-xs font-medium opacity-100 backdrop-blur-md transition hover:bg-blue-600 sm:opacity-0 sm:group-hover:opacity-100"
                >
                  <Eye size={15} />
                  View details
                </button>
              </div>

              <div className="p-4">
                <h3 className="truncate font-semibold text-slate-100">
                  {image.filename || "Untitled image"}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  {formatDate(image.uploadedAt)}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(image.labels || []).slice(0, 3).map((label, index) => (
                    <span
                      key={`${label.name}-${index}`}
                      className="rounded-lg border border-violet-400/15 bg-violet-500/10 px-2.5 py-1 text-xs text-violet-300"
                    >
                      {label.name}
                    </span>
                  ))}

                  {!image.labels?.length && (
                    <span className="text-xs text-slate-500">
                      No AI labels available
                    </span>
                  )}

                  {(image.labels?.length || 0) > 3 && (
                    <span className="px-1 py-1 text-xs text-slate-500">
                      +{image.labels.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && filteredImages.length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-[#111827]/60 px-6 py-20 text-center">
          <Images size={42} className="mx-auto text-slate-600" />

          <h3 className="mt-4 text-lg font-semibold">
            {search ? "No matching photographs" : "Your gallery is empty"}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            {search
              ? "Try another filename or AI label."
              : "Upload event photographs to see them appear here automatically."}
          </p>
        </div>
      )}

      {/* IMAGE DETAILS MODAL */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111827] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div>
                <h2 className="font-semibold">Image Details</h2>
                <p className="mt-1 text-xs text-slate-500">
                  AI-generated image information
                </p>
              </div>

              <button
                onClick={() => setSelectedImage(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid gap-6 p-5 md:grid-cols-2">
              <div className="overflow-hidden rounded-xl bg-black">
                <img
                  src={selectedImage.viewUrl || selectedImage.imageUrl}
                  alt={selectedImage.filename}
                  className="max-h-[420px] w-full object-contain"
                />
              </div>

              <div>
                <h3 className="break-all text-xl font-semibold">
                  {selectedImage.filename}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  Uploaded {formatDate(selectedImage.uploadedAt)}
                </p>

                <div className="mt-6">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold">
                    <Sparkles size={17} className="text-violet-400" />
                    AI Detected Labels
                  </h4>

                  <div className="flex flex-wrap gap-2">
                    {(selectedImage.labels || []).map((label, index) => (
                      <span
                        key={`${label.name}-${index}`}
                        className="rounded-lg border border-violet-400/20 bg-violet-500/10 px-3 py-2 text-xs text-violet-300"
                      >
                        {label.name}
                        {typeof label.confidence === "number" &&
                          ` · ${label.confidence.toFixed(1)}%`}
                      </span>
                    ))}

                    {!selectedImage.labels?.length && (
                      <p className="text-sm text-slate-500">
                        No labels available.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-4 text-xs text-slate-400">
                  <p className="break-all">
                    <span className="text-slate-500">Original:</span>{" "}
                    {selectedImage.originalKey}
                  </p>

                  <p className="break-all">
                    <span className="text-slate-500">Thumbnail:</span>{" "}
                    {selectedImage.thumbnailKey}
                  </p>

                  <p className="break-all">
                    <span className="text-slate-500">Status:</span>{" "}
                    {selectedImage.status}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, title, value, color }) {
  const colors = {
    blue: "bg-blue-500/10 text-blue-400",
    green: "bg-emerald-500/10 text-emerald-400",
    purple: "bg-violet-500/10 text-violet-400",
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 transition hover:border-white/20">
      <div className="flex items-center justify-between">
        <span className="text-sm text-slate-400">{title}</span>

        <div className={`rounded-xl p-3 ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">
        From your image database
      </p>
    </div>
  );
}
