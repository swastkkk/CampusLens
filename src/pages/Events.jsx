import { API_URL } from '../config';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import {
  CalendarDays,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  X,
  Clock,
  Image as ImageIcon,
  Sparkles,
  AlertCircle,
} from 'lucide-react';


function StatusBadge({ status }) {
  const styles = {
    upcoming: 'bg-blue-500/10 text-blue-400',
    ongoing: 'bg-emerald-500/10 text-emerald-400',
    completed: 'bg-slate-700 text-slate-300',
  };

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${styles[status] || styles.completed}`}>
      {status || 'unknown'}
    </span>
  );
}

function EventCard({ event }) {
  return (
    <Link
  to={`/events/${event.eventId}`}
  className="block overflow-hidden rounded-2xl border border-slate-800 bg-[#111827] transition hover:-translate-y-1 hover:border-blue-500/40">
      <div className="flex h-36 items-center justify-center bg-gradient-to-br from-blue-600/20 via-violet-600/10 to-slate-900">
        <CalendarDays size={48} className="text-blue-400/70" />
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <StatusBadge status={event.status} />
          <span className="text-xs text-slate-500">
            {new Date(event.eventDate + 'T00:00:00').toLocaleDateString()}
          </span>
        </div>

        <h3 className="truncate text-lg font-semibold text-white">
          {event.name}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-slate-400">
          {event.description || 'No description provided.'}
        </p>

        <div className="mt-4 space-y-3 border-t border-slate-800 pt-4">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <MapPin size={16} className="text-blue-400" />
            <span className="truncate">{event.venue || 'Venue not specified'}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ImageIcon size={16} className="text-violet-400" />
            {event.photoCount ?? 0} photos
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    venue: '',
    eventDate: '',
    endDate: '',
  });

  const fetchEvents = async () => {
    try {
      setError('');
      const response = await fetch(`${API_URL}/events`);

      if (!response.ok) throw new Error('Could not load events.');

      const data = await response.json();
      setEvents(data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError('');

      const response = await fetch(`${API_URL}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Could not create event.');
      }

      setEvents((previous) => [data.event, ...previous]);
      setForm({
        name: '',
        description: '',
        venue: '',
        eventDate: '',
        endDate: '',
      });
      setShowModal(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredEvents = events.filter((event) =>
    `${event.name} ${event.venue} ${event.description}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const upcoming = events.filter((event) => event.status === 'upcoming').length;
  const ongoing = events.filter((event) => event.status === 'ongoing').length;

  return (
    <div className="min-h-screen bg-[#090d18] p-5 text-white sm:p-8">

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-400">
            <Sparkles size={16} />
            Event Management
          </div>

          <h1 className="text-3xl font-bold">Your Events</h1>

          <p className="mt-2 text-sm text-slate-400">
            Create, organize and manage your photography events.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-500"
        >
          <Plus size={19} />
          Create Event
        </button>
      </div>

      {error && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Summary */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Events', value: events.length, icon: CalendarDays },
          { label: 'Upcoming Events', value: upcoming, icon: Clock },
          { label: 'Ongoing Events', value: ongoing, icon: Sparkles },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-400">{item.label}</p>
                <Icon size={21} className="text-blue-400" />
              </div>
              <h2 className="mt-4 text-3xl font-bold">{item.value}</h2>
            </div>
          );
        })}
      </div>

      {/* Search and Refresh */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-xl border border-slate-800 bg-[#111827] px-4">
          <Search size={18} className="text-slate-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by name or venue..."
            className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <button
          onClick={() => {
            setLoading(true);
            fetchEvents();
          }}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Events */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div key={item} className="h-80 animate-pulse rounded-2xl bg-[#111827]" />
          ))}
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] py-16 text-center">
          <CalendarDays size={42} className="mx-auto mb-4 text-slate-600" />
          <h2 className="text-lg font-semibold">
            {search ? 'No matching events' : 'No events found'}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {search ? 'Try another search.' : 'Create your first event to get started.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredEvents.map((event) => (
            <EventCard key={event.eventId} event={event} />
          ))}
        </div>
      )}

      {/* Create Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold">Create New Event</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Add your event information.
                </p>
              </div>

              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              {[
                { name: 'name', label: 'Event Name', placeholder: 'Annual College Fest', required: true },
                { name: 'venue', label: 'Venue', placeholder: 'Main College Campus' },
              ].map((field) => (
                <div key={field.name}>
                  <label className="mb-2 block text-sm text-slate-300">{field.label}</label>
                  <input
                    required={field.required}
                    value={form[field.name]}
                    onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-700 bg-[#0d1422] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                  />
                </div>
              ))}

              <div>
                <label className="mb-2 block text-sm text-slate-300">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe your event..."
                  rows={3}
                  className="w-full rounded-xl border border-slate-700 bg-[#0d1422] px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { name: 'eventDate', label: 'Start Date' },
                  { name: 'endDate', label: 'End Date' },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="mb-2 block text-sm text-slate-300">{field.label}</label>
                    <input
                      type="date"
                      required={field.name === 'eventDate'}
                      min={field.name === 'endDate' ? form.eventDate : undefined}
                      value={form[field.name]}
                      onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                      className="w-full rounded-xl border border-slate-700 bg-[#0d1422] px-3 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>
                ))}
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {saving ? 'Creating Event...' : 'Create Event'}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
