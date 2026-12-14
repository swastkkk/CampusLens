import { API_URL } from '../config';
import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CalendarDays,
  Image as ImageIcon,
  CheckCircle,
  Clock,
  RefreshCw,
  Sparkles,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';


export default function Analytics() {
  const [events, setEvents] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError('');

      const [eventsResponse, imagesResponse] = await Promise.all([
        fetch(`${API_URL}/events`),
        fetch(`${API_URL}/images?limit=100`),
      ]);

      if (!eventsResponse.ok || !imagesResponse.ok) {
        throw new Error('Could not load analytics data.');
      }

      const eventsData = await eventsResponse.json();
      const imagesData = await imagesResponse.json();

      setEvents(eventsData.events || []);
      setImages(imagesData.images || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const stats = useMemo(() => {
    const totalPhotos = events.reduce(
      (sum, event) => sum + Number(event.photoCount || 0),
      0
    );

    const processed = images.filter(
      image => image.status === 'completed'
    ).length;

    const pending = images.filter(
      image => image.status !== 'completed'
    ).length;

    const completion = images.length
      ? Math.round((processed / images.length) * 100)
      : 0;

    return {
      totalEvents: events.length,
      totalPhotos,
      processed,
      pending,
      completion,
    };
  }, [events, images]);

  const eventStats = useMemo(() => {
    return [...events]
      .sort(
        (a, b) =>
          Number(b.photoCount || 0) - Number(a.photoCount || 0)
      );
  }, [events]);

  const labelStats = useMemo(() => {
    const counts = {};

    images.forEach(image => {
      if (!Array.isArray(image.labels)) return;

      image.labels.forEach(label => {
        const name = typeof label === 'string'
          ? label
          : label.Name || label.name;

        if (name) {
          counts[name] = (counts[name] || 0) + 1;
        }
      });
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [images]);

  const maxPhotos = Math.max(
    ...eventStats.map(event => Number(event.photoCount || 0)),
    1
  );

  const maxLabels = Math.max(
    ...labelStats.map(label => label.count),
    1
  );

  const cards = [
    {
      title: 'Total Events',
      value: stats.totalEvents,
      icon: CalendarDays,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10',
    },
    {
      title: 'Total Photos',
      value: stats.totalPhotos,
      icon: ImageIcon,
      color: 'text-violet-400',
      bg: 'bg-violet-500/10',
    },
    {
      title: 'Processed Photos',
      value: stats.processed,
      icon: CheckCircle,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10',
    },
    {
      title: 'Pending / Other',
      value: stats.pending,
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090d18] p-8 text-white">
        <div className="mb-8 h-10 w-64 animate-pulse rounded bg-slate-800" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map(item => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl bg-[#111827]"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090d18] p-5 text-white sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Sparkles size={17} />
            Performance Insights
          </div>

          <h1 className="text-3xl font-bold">Event Analytics</h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor event activity, image processing and AI insights.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-5 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          <RefreshCw size={17} />
          Refresh Analytics
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-800 bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{card.title}</p>

                <div className={`rounded-xl p-3 ${card.bg}`}>
                  <Icon size={21} className={card.color} />
                </div>
              </div>

              <h2 className="mt-5 text-3xl font-bold">
                {card.value.toLocaleString()}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Processing Overview */}
      <div className="mb-7 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Processing Overview</h2>
            <p className="mt-1 text-sm text-slate-500">
              Based on the images returned by the API.
            </p>
          </div>

          <TrendingUp className="text-emerald-400" size={22} />
        </div>

        <div className="mb-3 flex justify-between text-sm">
          <span className="text-slate-400">Completion rate</span>
          <span className="font-semibold text-emerald-400">
            {stats.completion}%
          </span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all"
            style={{ width: `${stats.completion}%` }}
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-5 text-xs text-slate-400">
          <span>{stats.processed} completed</span>
          <span>{stats.pending} pending or other statuses</span>
        </div>
      </div>

      {/* Event-wise Statistics */}
      <div className="mb-7 rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-6 flex items-center gap-2">
          <CalendarDays className="text-blue-400" size={20} />
          <h2 className="text-lg font-semibold">Photos by Event</h2>
        </div>

        {eventStats.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No event data available yet.
          </p>
        ) : (
          <div className="space-y-6">
            {eventStats.map(event => {
              const count = Number(event.photoCount || 0);
              const percentage = (count / maxPhotos) * 100;

              return (
                <div key={event.eventId}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="truncate text-sm font-medium text-slate-300">
                      {event.name}
                    </span>

                    <span className="text-sm text-slate-400">
                      {count} photos
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-600 to-violet-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* AI Label Analytics */}
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">
        <div className="mb-6 flex items-center gap-2">
          <Sparkles className="text-violet-400" size={20} />
          <h2 className="text-lg font-semibold">
            Most Detected AI Labels
          </h2>
        </div>

        {labelStats.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            AI label data is not available yet.
          </p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {labelStats.map(label => (
              <div key={label.name}>
                <div className="mb-2 flex justify-between gap-3 text-sm">
                  <span className="text-slate-300">{label.name}</span>
                  <span className="text-slate-500">
                    {label.count} detections
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-violet-500"
                    style={{
                      width: `${(label.count / maxLabels) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="mt-5 text-xs text-slate-500">
        Note: Event photo totals use DynamoDB event counters. Processing
        and AI-label statistics use the latest API response, limited
        to 100 images.
      </p>

    </div>
  );
}
