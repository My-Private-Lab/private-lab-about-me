import { Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Utils from './pages/Utils';
import { Suspense } from 'react';
import { tools } from './tools/registry';
import { LangToggle } from './components/LangToggle';
import { ThemeToggle } from './components/ThemeToggle';

export default function App() {
  return (
    <>
      <div className="top-controls">
        <LangToggle />
        <ThemeToggle />
      </div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/utils" element={<Utils />} />
        {tools.map(({ href, Page }) => (
          <Route key={href} path={href} element={<Suspense fallback={null}><Page /></Suspense>} />
        ))}

        {/* Preserve the original static URLs (and any unknown path). */}
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/projects.html" element={<Navigate to="/projects" replace />} />
        <Route path="/utils.html" element={<Navigate to="/utils" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
