import { API_URL } from '../config';
import { useEffect, useState } from 'react';

import {
  CloudUpload,
  Image as ImageIcon,
  Trash2,
  X,
  FolderOpen,
  CalendarDays,
  RefreshCw,
} from 'lucide-react';


export default function Upload() {
  const [images, setImages] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [error, setError] = useState('');

  // Fetch events from Flask
  const fetchEvents = async () => {
    try {
      setLoadingEvents(true);
      setError('');

      const response = await fetch(`${API_URL}/events`);

      if (!response.ok) {
        throw new Error('Could not fetch events.');
      }

      const data = await response.json();
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingEvents(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Handle selected photographs
  const handleFiles = (files) => {
    const validImages = Array.from(files).filter(
      (file) =>
        file.type.startsWith('image/') &&
        file.size <= 10 * 1024 * 1024
    );

    const newImages = validImages.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      status: 'pending',
    }));

    setImages((old) => [...old, ...newImages]);

    if (validImages.length !== files.length) {
      setError(
        'Some files were skipped. Only images up to 10 MB are allowed.'
      );
    } else {
      setError('');
    }
  };

  const updateStatus = (id, status) => {
    setImages((old) =>
      old.map((image) =>
        image.id === id ? { ...image, status } : image
      )
    );
  };

  // Upload photographs to S3
  const uploadImages = async () => {
    if (!selectedEvent) {
      setError('Please select an event before uploading.');
      return;
    }

    setUploading(true);
    setError('');

    for (const image of images) {
      if (image.status === 'uploaded') continue;

      updateStatus(image.id, 'uploading');

      try {
        // Request an event-specific secure upload URL
        const response = await fetch(
          `${API_URL}/create-upload-url`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              filename: image.file.name,
              contentType: image.file.type,
              eventId: selectedEvent,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || 'Could not generate upload URL.'
          );
        }

        // Upload directly to private S3 bucket
        const uploadResponse = await fetch(data.uploadUrl, {
          method: 'PUT',
          headers: {
            'Content-Type': image.file.type,
          },
          body: image.file,
        });

        if (!uploadResponse.ok) {
          throw new Error(
            `S3 upload failed: ${uploadResponse.status}`
          );
        }

        updateStatus(image.id, 'uploaded');

        console.log(
          'S3 upload successful:',
          image.file.name,
          'Event:',
          selectedEvent
        );
      } catch (err) {
        console.error(err);
        updateStatus(image.id, 'failed');
        setError(err.message);
      }
    }

    setUploading(false);
  };

  const removeImage = (id) => {
    setImages((old) => {
      const selected = old.find((image) => image.id === id);

      if (selected) {
        URL.revokeObjectURL(selected.preview);
      }

      return old.filter((image) => image.id !== id);
    });
  };

  const clearImages = () => {
    images.forEach((image) =>
      URL.revokeObjectURL(image.preview)
    );

    setImages([]);
  };

  const uploadedCount = images.filter(
    (image) => image.status === 'uploaded'
  ).length;

  const selectedEventDetails = events.find(
    (event) => event.eventId === selectedEvent
  );

  return (
    <div className="min-h-screen bg-[#0b1120] p-6 md:p-8 text-white">

      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-blue-400 font-medium mb-2">
          MEDIA MANAGEMENT
        </p>

        <h1 className="text-3xl font-bold">
          Upload Photos
        </h1>

        <p className="text-slate-400 mt-2">
          Upload photographs directly to AWS S3 and organize
          them by event.
        </p>
      </div>

      {/* Event Selection */}
      <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-6 mb-7">

        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-blue-500/10 rounded-xl">
            <CalendarDays className="text-blue-400" size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-lg">
              Select Event
            </h2>

            <p className="text-sm text-slate-400">
              Choose which event these photographs belong to.
            </p>
          </div>
        </div>

        {loadingEvents ? (
          <p className="text-slate-400 text-sm">
            Loading events...
          </p>
        ) : events.length === 0 ? (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-amber-400 text-sm">
              No events found. Create an event first.
            </p>

            <button
              onClick={fetchEvents}
              className="flex items-center gap-2 text-blue-400 text-sm"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        ) : (
          <select
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
            disabled={uploading}
            className="w-full bg-[#0b1120] border border-slate-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500"
          >
            <option value="">Choose an event...</option>

            {events.map((event) => (
              <option
                key={event.eventId}
                value={event.eventId}
              >
                {event.name} — {event.eventDate}
              </option>
            ))}
          </select>
        )}

        {selectedEventDetails && (
          <div className="mt-4 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
            <p className="text-sm text-blue-300 font-medium">
              Selected event
            </p>

            <p className="font-semibold mt-1">
              {selectedEventDetails.name}
            </p>

            <p className="text-sm text-slate-400 mt-1">
              {selectedEventDetails.venue || 'Venue not specified'}
            </p>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-2xl p-10 md:p-14 text-center transition ${
          isDragging
            ? 'border-blue-400 bg-blue-500/10'
            : 'border-slate-700 bg-[#111c30]'
        }`}
      >
        <CloudUpload
          size={48}
          className="mx-auto text-blue-400"
        />

        <h2 className="text-xl font-bold mt-5">
          Drag and drop photographs
        </h2>

        <p className="text-slate-400 mt-2">
          Or browse your computer to select files.
        </p>

        <label className="inline-flex gap-2 items-center mt-6 bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl cursor-pointer transition">
          <FolderOpen size={19} />
          Browse Files

          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </label>

        <p className="text-xs text-slate-500 mt-4">
          Image files only · Maximum 10 MB per image
        </p>
      </div>

      {/* Selected Images */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mt-9 mb-5">

        <div>
          <h2 className="font-bold text-xl">
            Selected Photographs
          </h2>

          <p className="text-sm text-slate-400 mt-1">
            {images.length} selected · {uploadedCount} uploaded
          </p>
        </div>

        <button
          onClick={clearImages}
          disabled={uploading || images.length === 0}
          className="flex items-center gap-2 text-red-400 hover:text-red-300 disabled:opacity-40"
        >
          <Trash2 size={18} />
          Clear All
        </button>
      </div>

      {/* Image Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

          {images.map((image) => (
            <div
              key={image.id}
              className="bg-[#111c30] border border-slate-800 rounded-2xl overflow-hidden"
            >
              <div className="relative">
                <img
                  src={image.preview}
                  alt={image.file.name}
                  className="w-full h-44 object-cover"
                />

                <button
                  disabled={uploading}
                  onClick={() => removeImage(image.id)}
                  className="absolute top-2 right-2 bg-black/70 p-2 rounded-full text-white hover:bg-red-600"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="p-4">
                <p className="text-sm font-medium truncate">
                  {image.file.name}
                </p>

                <p className="text-xs text-slate-400 mt-2">
                  {(image.file.size / 1024 / 1024).toFixed(2)} MB
                </p>

                <p className={`text-xs font-semibold mt-3 ${
                  image.status === 'uploaded'
                    ? 'text-green-400'
                    : image.status === 'failed'
                    ? 'text-red-400'
                    : image.status === 'uploading'
                    ? 'text-amber-400'
                    : 'text-blue-400'
                }`}>
                  {image.status.toUpperCase()}
                </p>
              </div>
            </div>
          ))}

        </div>
      ) : (
        <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-12 text-center">
          <ImageIcon
            className="mx-auto text-slate-600"
            size={42}
          />

          <p className="text-slate-400 mt-4">
            No photographs selected yet.
          </p>
        </div>
      )}

      {/* Upload Button */}
      <div className="flex justify-end mt-8">
        <button
          onClick={uploadImages}
          disabled={
            uploading ||
            !selectedEvent ||
            images.length === 0 ||
            images.every((image) => image.status === 'uploaded')
          }
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 text-white px-8 py-3 rounded-xl font-semibold transition"
        >
          <CloudUpload size={19} />

          {uploading ? 'Uploading...' : 'Upload to AWS S3'}
        </button>
      </div>

    </div>
  );
}
