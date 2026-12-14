import { API_URL } from '../config';
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Image as ImageIcon,
  RefreshCw,
  AlertCircle,
  Sparkles,
  X,
} from 'lucide-react';


export default function EventDetails() {
  const { eventId } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      setError('');

      const [eventResponse, imagesResponse] = await Promise.all([
        fetch(`${API_URL}/events/${eventId}`),
        fetch(`${API_URL}/events/${eventId}/images`),
      ]);

      const eventData = await eventResponse.json();
      const imagesData = await imagesResponse.json();

      if (!eventResponse.ok) {
        throw new Error(eventData.error || 'Could not load event.');
      }

      if (!imagesResponse.ok) {
        throw new Error(imagesData.error || 'Could not load event photos.');
      }

      setEvent(eventData.event || eventData);
      setImages(imagesData.images || []);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
  }, [eventId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d18] p-8 text-white">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="mb-6 h-8 w-48 rounded bg-slate-800" />
          <div className="mb-8 h-40 rounded-2xl bg-[#111827]" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-64 rounded-2xl bg-[#111827]" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-[#090d18] p-8 text-white">
        <button
          onClick={() => navigate('/events')}
          className="mb-6 flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Events
        </button>

        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-red-300">
          <AlertCircle className="mb-3" />
          {error || 'Event not found.'}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090d18] p-5 text-white sm:p-8">
      <div className="mx-auto max-w-7xl">

        <button
          onClick={() => navigate('/events')}
          className="mb-6 flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Events
        </button>

        {/* Event Header */}
        <div className="mb-8 overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]">
          <div className="bg-gradient-to-r from-blue-600/20 via-violet-600/10 to-transparent p-6 sm:p-8">
            <div className="mb-3 flex items-center gap-2 text-sm text-blue-400">
              <Sparkles size={16} />
              Event Overview
            </div>

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div>
                <h1 className="text-3xl font-bold sm:text-4xl">
                  {event.name}
                </h1>

                <p className="mt-3 max-w-2xl text-sm text-slate-400">
                  {event.description || 'No description provided.'}
                </p>
              </div>

              <span className="w-fit rounded-full bg-blue-500/10 px-4 py-2 text-xs font-medium capitalize text-blue-400">
                {event.status || 'Event'}
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-6 border-t border-slate-700/60 pt-5">
              <div className="flex items-center gap-2 text-sm text-slate-300">
                <CalendarDays size={17} className="text-blue-400" />
                {event.eventDate
                  ? new Date(event.eventDate + 'T00:00:00').toLocaleDateString()
                  : 'Date not specified'}
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin size={17} className="text-blue-400" />
                {event.venue || 'Venue not specified'}
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-300">
                <ImageIcon size={17} className="text-violet-400" />
                {images.length} photos
              </div>
            </div>
          </div>
        </div>

        {/* Photo Gallery Heading */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">Event Gallery</h2>
            <p className="mt-1 text-sm text-slate-400">
              Photos uploaded for this event.
            </p>
          </div>

          <button
            onClick={fetchEventData}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            <RefreshCw size={16} />
            Refresh Photos
          </button>
        </div>

        {/* Photos */}
        {images.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-[#111827] py-16 text-center">
            <ImageIcon size={44} className="mx-auto mb-4 text-slate-600" />
            <h3 className="text-lg font-semibold">No photos yet</h3>
            <p className="mt-2 text-sm text-slate-500">
              Upload photos and select this event to see them here.
            </p>
            <button
              onClick={() => navigate('/upload')}
              className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium hover:bg-blue-500"
            >
              Upload Photos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {images.map((image) => {
              const imageUrl =
                image.thumbnailUrl ||
                image.thumbnail_url ||
                image.viewUrl ||
                image.imageUrl ||
                image.optimizedUrl;

              return (
                <button
                  key={image.imageId || image.originalKey}
                  onClick={() => setSelectedImage({ ...image, displayUrl: imageUrl })}
                  className="group overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] text-left transition hover:-translate-y-1 hover:border-blue-500/40"
                >
                  <div className="flex aspect-[4/3] items-center justify-center overflow-hidden bg-slate-900">
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={image.filename || 'Event photo'}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ImageIcon size={36} className="text-slate-600" />
                    )}
                  </div>

                  <div className="p-4">
                    <p className="truncate text-sm font-medium text-white">
                      {image.filename ||
                        image.imageId?.split('/').pop() ||
                        'Event photo'}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {image.status || 'Uploaded'}
                    </p>

                    {Array.isArray(image.labels) && image.labels.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {image.labels.slice(0, 3).map((label, index) => (
                          <span
                            key={`${label.Name || label.name || label}-${index}`}
                            className="rounded-full bg-violet-500/10 px-2 py-1 text-xs text-violet-300"
                          >
                            {label.Name || label.name || label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-[#111827] p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white hover:bg-black"
            >
              <X size={20} />
            </button>

            {selectedImage.displayUrl && (
              <img
                src={selectedImage.displayUrl}
                alt="Selected event"
                className="max-h-[65vh] w-full rounded-xl object-contain"
              />
            )}

            <div className="p-2">
              <h3 className="mt-3 font-semibold text-white">
                {selectedImage.filename ||
                  selectedImage.imageId?.split('/').pop() ||
                  'Event photo'}
              </h3>

              <p className="mt-2 text-sm text-slate-400">
                Processing status: {selectedImage.status || 'Unknown'}
              </p>

              {Array.isArray(selectedImage.labels) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedImage.labels.map((label, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-300"
                    >
                      {label.Name || label.name || label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
