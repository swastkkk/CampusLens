import { API_URL } from '../config';
import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Image as ImageIcon,
  Sparkles,
  LoaderCircle,
} from 'lucide-react';


export default function Processing() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchImages = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/images?limit=100`);

      if (!response.ok) {
        throw new Error('Unable to fetch processing information.');
      }

      const data = await response.json();
      setImages(data.images || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const stats = useMemo(() => {
    const completed = images.filter(
      image => image.status === 'completed'
    ).length;

    const failed = images.filter(
      image => image.status === 'failed'
    ).length;

    const pending = images.filter(
      image => !['completed', 'failed'].includes(image.status)
    ).length;

    return {
      total: images.length,
      completed,
      failed,
      pending,
    };
  }, [images]);

  const getStatus = (status) => {
    switch (status) {
      case 'completed':
        return {
          label: 'Completed',
          icon: CheckCircle,
          style: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        };

      case 'failed':
        return {
          label: 'Failed',
          icon: AlertCircle,
          style: 'bg-red-500/10 text-red-400 border-red-500/20',
        };

      default:
        return {
          label: status || 'Pending',
          icon: Clock,
          style: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
        };
    }
  };

  const cards = [
    {
      title: 'Total Images',
      value: stats.total,
      icon: ImageIcon,
      color: 'text-blue-400',
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircle,
      color: 'text-emerald-400',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'text-amber-400',
    },
    {
      title: 'Failed',
      value: stats.failed,
      icon: AlertCircle,
      color: 'text-red-400',
    },
  ];

  return (
    <div className="min-h-screen bg-[#090d18] p-5 text-white sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Activity size={17} />
            System Monitoring
          </div>

          <h1 className="text-3xl font-bold">
            Image Processing
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor image processing and AI analysis tasks.
          </p>
        </div>

        <button
          onClick={fetchImages}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-5 py-3 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-800 bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">
                  {card.title}
                </p>

                <Icon size={22} className={card.color} />
              </div>

              <h2 className="mt-5 text-3xl font-bold">
                {loading ? '...' : card.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Processing Summary */}
      <div className="mb-7 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="text-violet-400" size={21} />
          <h2 className="text-lg font-semibold">
            Processing Summary
          </h2>
        </div>

        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : (
          <>
            <div className="mb-3 flex justify-between text-sm">
              <span className="text-slate-400">
                Completion Rate
              </span>
              <span className="font-semibold text-emerald-400">
                {stats.total
                  ? Math.round((stats.completed / stats.total) * 100)
                  : 0}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400"
                style={{
                  width: `${
                    stats.total
                      ? (stats.completed / stats.total) * 100
                      : 0
                  }%`,
                }}
              />
            </div>

            <p className="mt-3 text-xs text-slate-500">
              Based on images returned by the API.
            </p>
          </>
        )}
      </div>

      {/* Image Processing Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#111827]">
        <div className="border-b border-slate-800 p-6">
          <h2 className="text-lg font-semibold">
            Processing Queue
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Image processing records from your database.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-400">
            <LoaderCircle className="animate-spin" />
            Loading processing records...
          </div>
        ) : images.length === 0 ? (
          <div className="p-12 text-center">
            <ImageIcon size={38} className="mx-auto mb-3 text-slate-600" />
            <p className="font-medium">No images found</p>
            <p className="mt-2 text-sm text-slate-500">
              Upload images to see processing records here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/70 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Image</th>
                  <th className="px-6 py-4">AI Labels</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Uploaded</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {images.map((image, index) => {
                  const status = getStatus(image.status);
                  const StatusIcon = status.icon;

                  const filename =
                    image.filename ||
                    image.imageId ||
                    image.originalKey?.split('/').pop() ||
                    `Image ${index + 1}`;

                  const labels = Array.isArray(image.labels)
                    ? image.labels
                    : [];

                  return (
                    <tr
                      key={image.imageId || index}
                      className="transition hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <ImageIcon
                            size={18}
                            className="shrink-0 text-blue-400"
                          />
                          <span className="max-w-52 truncate font-medium text-slate-200">
                            {filename}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex max-w-64 flex-wrap gap-1">
                          {labels.slice(0, 3).map((label, i) => {
                            const name =
                              typeof label === 'string'
                                ? label
                                : label.Name || label.name;

                            return name ? (
                              <span
                                key={`${name}-${i}`}
                                className="rounded-md bg-violet-500/10 px-2 py-1 text-xs text-violet-300"
                              >
                                {name}
                              </span>
                            ) : null;
                          })}

                          {labels.length === 0 && (
                            <span className="text-xs text-slate-500">
                              No labels
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${status.style}`}>
                          <StatusIcon size={13} />
                          {status.label}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-xs text-slate-400">
                        {image.uploadedAt
                          ? new Date(image.uploadedAt).toLocaleString()
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="mt-5 text-xs text-slate-500">
        Records are loaded from the latest 100 images returned by your backend.
        Refresh to fetch updated information.
      </p>
    </div>
  );
}
