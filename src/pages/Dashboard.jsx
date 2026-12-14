import { API_URL } from '../config';
import { useEffect, useMemo, useState } from 'react';
import {
  Images,
  CalendarDays,
  CloudUpload,
  CheckCircle,
  RefreshCw,
  Sparkles,
  Activity,
  ArrowUpRight,
  Clock3,
  Image as ImageIcon,
  AlertCircle,
} from 'lucide-react';


function StatCard({ title, value, subtitle, icon: Icon, accent }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5 transition hover:border-slate-700">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-xl p-3 ${accent}`}>
          <Icon size={21} />
        </div>
      </div>

      <h2 className="mt-5 text-3xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function formatDate(date) {
  if (!date) return 'Date unavailable';

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return 'Date unavailable';

  return parsed.toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function Dashboard() {
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setError('');

      const response = await fetch(`${API_URL}/images?limit=100`);

      if (!response.ok) {
        throw new Error('Unable to fetch dashboard data.');
      }

      const data = await response.json();
      setImages(data.images || []);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const stats = useMemo(() => {
    const total = images.length;

    const processed = images.filter(
      (image) => image.status === 'completed'
    ).length;

    const pending = total - processed;

    const totalLabels = images.reduce(
      (sum, image) => sum + (image.labels?.length || 0),
      0
    );

    const completionRate = total
      ? Math.round((processed / total) * 100)
      : 0;

    return {
      total,
      processed,
      pending,
      totalLabels,
      completionRate,
    };
  }, [images]);

  const recentImages = useMemo(() => {
    return [...images]
      .sort(
        (a, b) =>
          new Date(b.uploadedAt || 0) -
          new Date(a.uploadedAt || 0)
      )
      .slice(0, 5);
  }, [images]);

  return (
    <div className="min-h-screen bg-[#090d18] p-5 text-white sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Sparkles size={16} />
            CampusLens Analytics
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor your event photography platform and AI processing activity.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-[#111827] px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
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
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Photos"
          value={loading ? '...' : stats.total}
          subtitle="Images available in your gallery"
          icon={Images}
          accent="bg-blue-500/10 text-blue-400"
        />

        <StatCard
          title="Processed Photos"
          value={loading ? '...' : stats.processed}
          subtitle="Successfully processed by AWS"
          icon={CheckCircle}
          accent="bg-emerald-500/10 text-emerald-400"
        />

        <StatCard
          title="AI Labels Detected"
          value={loading ? '...' : stats.totalLabels}
          subtitle="Labels identified by Rekognition"
          icon={Sparkles}
          accent="bg-violet-500/10 text-violet-400"
        />

        <StatCard
          title="Pending Processing"
          value={loading ? '...' : stats.pending}
          subtitle="Images not marked completed"
          icon={Activity}
          accent="bg-orange-500/10 text-orange-400"
        />

      </div>

      {/* Main Content */}
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Recent Activity */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6 xl:col-span-2">

          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Recent Uploads</h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest images uploaded to your platform
              </p>
            </div>

            <Images className="text-blue-400" size={21} />
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-16 animate-pulse rounded-xl bg-slate-800/60"
                />
              ))}
            </div>
          ) : recentImages.length === 0 ? (
            <div className="py-12 text-center">
              <ImageIcon className="mx-auto mb-3 text-slate-600" size={35} />
              <p className="font-medium text-slate-300">No images yet</p>
              <p className="mt-2 text-sm text-slate-500">
                Upload your first event photos to see activity here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentImages.map((image) => (
                <div
                  key={image.imageId}
                  className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#0d1422] p-3"
                >
                  <img
                    src={image.imageUrl}
                    alt={image.filename || 'Uploaded photo'}
                    className="h-14 w-14 rounded-lg object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-200">
                      {image.filename || 'Untitled image'}
                    </p>

                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <Clock3 size={12} />
                      {formatDate(image.uploadedAt)}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs ${
                      image.status === 'completed'
                        ? 'bg-emerald-500/10 text-emerald-400'
                        : 'bg-orange-500/10 text-orange-400'
                    }`}
                  >
                    {image.status || 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Processing Status */}
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-6">

          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
              <Activity size={21} />
            </div>

            <div>
              <h2 className="font-semibold">AI Processing Status</h2>
              <p className="text-xs text-slate-500">Current image statistics</p>
            </div>
          </div>

          <div className="mb-3 flex items-end justify-between">
            <span className="text-sm text-slate-400">
              Processing completion
            </span>

            <span className="text-2xl font-bold text-white">
              {loading ? '...' : `${stats.completionRate}%`}
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-700"
              style={{ width: `${loading ? 0 : stats.completionRate}%` }}
            />
          </div>

          <div className="mt-6 space-y-4">

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Successfully processed
              </div>

              <span className="font-semibold text-white">
                {loading ? '...' : stats.processed}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="h-2 w-2 rounded-full bg-orange-400" />
                Pending / Other status
              </div>

              <span className="font-semibold text-white">
                {loading ? '...' : stats.pending}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                Total AI labels
              </div>

              <span className="font-semibold text-white">
                {loading ? '...' : stats.totalLabels}
              </span>
            </div>

          </div>

          <div className="mt-7 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-blue-300">
              <Sparkles size={16} />
              AI Insights
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-400">
              AWS Rekognition automatically identifies objects, scenes and
              visual elements in uploaded event photos.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Information */}
      <div className="mt-8 flex flex-col justify-between gap-3 rounded-2xl border border-slate-800 bg-[#111827] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="font-medium text-slate-200">
            Your image processing platform is connected
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Dashboard statistics are loaded from your Flask API and DynamoDB records.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          API Connected
        </div>
      </div>

    </div>
  );
}
