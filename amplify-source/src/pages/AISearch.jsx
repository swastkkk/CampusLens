import { API_URL } from '../config';
import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sparkles,
  Image as ImageIcon,
  RefreshCw,
  X,
  CalendarDays,
  SlidersHorizontal,
  AlertCircle,
  Tag,
  Eye,
} from 'lucide-react';


function getLabelName(label) {
  if (typeof label === 'string') return label;
  return label?.Name || label?.name || '';
}

function getLabelConfidence(label) {
  if (typeof label === 'string') return null;
  return label?.Confidence ?? label?.confidence ?? null;
}

function getFilename(image) {
  return (
    image.filename ||
    image.imageId?.split('/').pop() ||
    image.originalKey?.split('/').pop() ||
    'Event photo'
  );
}

function getImageUrl(image) {
  return (
    image.imageUrl ||
    image.thumbnailUrl ||
    image.viewUrl ||
    image.optimizedUrl ||
    ''
  );
}

function PhotoCard({ image, onClick }) {
  const labels = Array.isArray(image.labels) ? image.labels : [];

  return (
    <button
      onClick={onClick}
      className="group overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] text-left transition hover:-translate-y-1 hover:border-blue-500/50"
    >
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-900">
        {getImageUrl(image) ? (
          <img
            src={getImageUrl(image)}
            alt={getFilename(image)}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <ImageIcon size={38} className="text-slate-600" />
        )}

        <div className="absolute right-3 top-3 rounded-lg bg-black/60 p-2 text-white opacity-0 transition group-hover:opacity-100">
          <Eye size={17} />
        </div>

        <span className="absolute bottom-3 left-3 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium capitalize text-emerald-300 backdrop-blur">
          {image.status || 'Processed'}
        </span>
      </div>

      <div className="p-4">
        <h3 className="truncate text-sm font-semibold text-white">
          {getFilename(image)}
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          {labels.length} AI labels detected
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          {labels.slice(0, 4).map((label, index) => (
            <span
              key={`${getLabelName(label)}-${index}`}
              className="rounded-full bg-violet-500/10 px-2.5 py-1 text-xs text-violet-300"
            >
              {getLabelName(label)}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

export default function AISearch() {
  const [images, setImages] = useState([]);
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');

      const [imagesResponse, eventsResponse] = await Promise.all([
        fetch(`${API_URL}/images?limit=100`),
        fetch(`${API_URL}/events`),
      ]);

      const imagesData = await imagesResponse.json();
      const eventsData = await eventsResponse.json();

      if (!imagesResponse.ok) {
        throw new Error(imagesData.error || 'Could not load photos.');
      }

      if (!eventsResponse.ok) {
        throw new Error(eventsData.error || 'Could not load events.');
      }

      setImages(imagesData.images || []);
      setEvents(eventsData.events || []);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const eventNames = useMemo(() => {
    return Object.fromEntries(
      events.map((event) => [event.eventId, event.name])
    );
  }, [events]);

  const filteredImages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return images
      .map((image) => {
        const labels = Array.isArray(image.labels) ? image.labels : [];

        const labelText = labels
          .map(getLabelName)
          .join(' ')
          .toLowerCase();

        const filename = getFilename(image).toLowerCase();
        const eventName = (eventNames[image.eventId] || '').toLowerCase();

        const searchableText = `${filename} ${labelText} ${eventName}`;

        const words = query.split(/\s+/).filter(Boolean);

        const matchedWords = words.filter((word) =>
          searchableText.includes(word)
        );

        return {
          ...image,
          searchScore: matchedWords.length,
          hasSearchMatch: !query || matchedWords.length > 0,
        };
      })
      .filter((image) => {
        const eventMatch =
          selectedEvent === 'all' || image.eventId === selectedEvent;

        const statusMatch =
          selectedStatus === 'all' ||
          (image.status || '').toLowerCase() === selectedStatus;

        return eventMatch && statusMatch && image.hasSearchMatch;
      })
      .sort((a, b) => b.searchScore - a.searchScore);
  }, [images, search, selectedEvent, selectedStatus, eventNames]);

  const suggestedSearches = [
    'People',
    'Concert',
    'Crowd',
    'Celebrating',
    'Stage',
    'Lighting',
  ];

  return (
    <div className="min-h-screen bg-[#090d18] p-5 text-white sm:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
              <Sparkles size={17} />
              Intelligent Photo Discovery
            </div>

            <h1 className="text-3xl font-bold">AI Photo Search</h1>

            <p className="mt-2 text-sm text-slate-400">
              Discover event photos using automatically detected AI labels.
            </p>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>

        {/* Search Box */}
        <div className="mb-6 rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={18} className="text-violet-400" />
            <h2 className="font-semibold">Search your photographs</h2>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-700 bg-[#0d1422] px-4 transition focus-within:border-blue-500">
              <Search size={20} className="shrink-0 text-slate-500" />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearch('');
                }}
                placeholder="Try Concert, Crowd, People celebrating..."
                className="w-full bg-transparent py-4 text-sm text-white outline-none placeholder:text-slate-500"
              />

              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="text-slate-500 hover:text-white"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <button
              onClick={() => {
                setSearch('');
                setSelectedEvent('all');
                setSelectedStatus('all');
              }}
              className="rounded-xl bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-500"
            >
              Clear Filters
            </button>
          </div>

          <div className="mt-5">
            <p className="mb-3 text-xs font-medium text-slate-500">
              TRY SEARCHING
            </p>

            <div className="flex flex-wrap gap-2">
              {suggestedSearches.map((term) => (
                <button
                  key={term}
                  onClick={() => setSearch(term)}
                  className="rounded-full border border-slate-700 bg-slate-800/50 px-3 py-2 text-xs text-slate-300 transition hover:border-blue-500/50 hover:text-blue-300"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Search matches photo filenames and AI labels generated by Amazon Rekognition.
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-800 bg-[#111827] px-4">
            <CalendarDays size={17} className="text-blue-400" />

            <select
              value={selectedEvent}
              onChange={(e) => setSelectedEvent(e.target.value)}
              className="w-full bg-transparent py-3 text-sm text-slate-300 outline-none"
            >
              <option value="all" className="bg-[#111827]">
                All Events
              </option>

              {events.map((event) => (
                <option
                  key={event.eventId}
                  value={event.eventId}
                  className="bg-[#111827]"
                >
                  {event.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-800 bg-[#111827] px-4">
            <SlidersHorizontal size={17} className="text-violet-400" />

            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-transparent py-3 text-sm text-slate-300 outline-none"
            >
              <option value="all" className="bg-[#111827]">
                All Processing Statuses
              </option>
              <option value="completed" className="bg-[#111827]">
                Completed
              </option>
              <option value="processing" className="bg-[#111827]">
                Processing
              </option>
              <option value="failed" className="bg-[#111827]">
                Failed
              </option>
            </select>
          </div>
        </div>

        {/* Results Summary */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">Search Results</h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredImages.length} matching photos found
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-blue-500/10 px-3 py-2 text-xs text-blue-300">
            <ImageIcon size={15} />
            {images.length} loaded photos
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-72 animate-pulse rounded-2xl bg-[#111827]"
              />
            ))}
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#111827] py-16 text-center">
            <Search size={42} className="mx-auto mb-4 text-slate-600" />

            <h3 className="text-lg font-semibold">
              No matching photos found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search term or change your filters.
            </p>

            <button
              onClick={() => {
                setSearch('');
                setSelectedEvent('all');
                setSelectedStatus('all');
              }}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium hover:bg-blue-500"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredImages.map((image) => (
              <PhotoCard
                key={image.imageId || image.originalKey}
                image={image}
                onClick={() => setSelectedImage(image)}
              />
            ))}
          </div>
        )}

        {/* Image Preview Modal */}
        {selectedImage && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4"
            onClick={() => setSelectedImage(null)}
          >
            <div
              className="relative my-auto max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute right-4 top-4 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black"
              >
                <X size={20} />
              </button>

              {getImageUrl(selectedImage) && (
                <img
                  src={
                    selectedImage.viewUrl ||
                    getImageUrl(selectedImage)
                  }
                  alt={getFilename(selectedImage)}
                  className="max-h-[60vh] w-full rounded-xl object-contain"
                />
              )}

              <h3 className="mt-5 text-lg font-semibold">
                {getFilename(selectedImage)}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Event: {eventNames[selectedImage.eventId] || 'Unknown event'}
              </p>

              <p className="mt-1 text-sm text-slate-400">
                Status: {selectedImage.status || 'Unknown'}
              </p>

              <div className="mt-5">
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-white">
                  <Tag size={16} className="text-violet-400" />
                  AI Detection Results
                </div>

                <div className="flex flex-wrap gap-2">
                  {(selectedImage.labels || []).map((label, index) => {
                    const name = getLabelName(label);
                    const confidence = getLabelConfidence(label);

                    return (
                      <span
                        key={`${name}-${index}`}
                        className="rounded-full bg-violet-500/10 px-3 py-2 text-xs text-violet-300"
                      >
                        {name}
                        {confidence !== null &&
                          ` · ${Number(confidence).toFixed(1)}%`}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
