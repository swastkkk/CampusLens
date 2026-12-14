
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';

import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Upload from './pages/Upload';
import Gallery from './pages/Gallery';
import AISearch from './pages/AISearch';
import Processing from './pages/Processing';
import EventDetails from './pages/EventDetails';
import Analytics from './pages/Analytics';
function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50">

        <Sidebar />

        <div className="flex-1 min-w-0">
          <Navbar />

          <main>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/events" element={<Events />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/search" element={<AISearch />} />
              <Route path="/events/:eventId" element={<EventDetails />} />
              <Route path="/processing" element={<Processing />} />
              <Route path="/analytics" element={<Analytics />} />
            </Routes>
          </main>
        </div>

      </div>
    </BrowserRouter>
  );
}

export default App;
