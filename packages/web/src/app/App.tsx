import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { IssuePage } from './routes/IssuePage.js';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/workspace/my-workspace/issues" replace />} />
        <Route path="/workspace/:slug/issues" element={<IssuePage />} />
      </Routes>
    </BrowserRouter>
  );
}
