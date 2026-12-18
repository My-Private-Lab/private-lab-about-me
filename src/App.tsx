import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell, LegacyLayout } from './app/layout/AppShell';
import { LabCatalogPage, labEntries } from './lab/registry';
import Home from './pages/Home';
import Projects from './pages/Projects';
import Utils from './pages/Utils';
import { tools } from './tools/registry';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        {/* Swiss Studio portal routes */}
        <Route path="/" element={<Home />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/utils" element={<Utils />} />
        <Route
          path="/lab"
          element={
            <Suspense fallback={null}>
              <LabCatalogPage />
            </Suspense>
          }
        />
        {labEntries.map(({ href, Page }) => (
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

        {/* Legacy tool pages keep existing card content and styles outside `.portal`. */}
        <Route element={<LegacyLayout />}>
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
      </Route>

      {/* Preserve the original static URLs (and any unknown path). */}
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="/projects.html" element={<Navigate to="/projects" replace />} />
      <Route path="/utils.html" element={<Navigate to="/utils" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
