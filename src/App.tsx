import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell, LegacyLayout } from './app/layout/AppShell';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Utils from './pages/Utils';
import { tools } from './tools/registry';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        {/* Legacy pages keep existing card content & styles outside `.portal`. */}
        <Route element={<LegacyLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/projects" element={<Projects />} />
          {tools.map(({ href, Page }) => (
            <Route
              key={href}
              path={href}
              element={
                <Suspense fallback={null}>
                  <Page />
                </Suspense>
              }
            />
          ))}
        </Route>

        {/* Swiss Studio portal routes */}
        <Route path="/utils" element={<Utils />} />
      </Route>

      {/* Preserve the original static URLs (and any unknown path). */}
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="/projects.html" element={<Navigate to="/projects" replace />} />
      <Route path="/utils.html" element={<Navigate to="/utils" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
