import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import DisplayMode from './pages/DisplayMode';
import AdminMode from './pages/AdminMode';
import { initSyncChannel } from './store/syncChannel';

export default function App() {
  useEffect(() => {
    initSyncChannel();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DisplayMode />} />
        <Route path="/admin" element={<AdminMode />} />
      </Routes>
    </BrowserRouter>
  );
}
