import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import Layout from './components/Layout';
import AboutPage from './pages/About';
import CleanPage from './pages/CleanPage';
import FaqsPage from './pages/Faqs';
import HomePage from './pages/Home';
import Legal from './pages/Legal';
import NotFoundPage from './pages/NotFound';
import PdfToolsPage from './pages/PdfTools';
import ToolPage from './pages/ToolPage';
import type { CategoryId } from './lib/types';

function SectionRoute() {
  const { sectionId } = useParams();
  return <PdfToolsPage sectionId={sectionId as CategoryId | undefined} />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="pdf-tools" element={<PdfToolsPage />} />
        <Route path="pdf-tools/:sectionId" element={<SectionRoute />} />
        <Route path="tools" element={<Navigate to="/pdf-tools" replace />} />
        <Route path="tools/:toolId" element={<ToolPage />} />
        <Route path="clean-a-web-page" element={<CleanPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="faqs" element={<FaqsPage />} />
        <Route path="privacy" element={<Legal />} />
        <Route path="contact" element={<Legal />} />
        <Route path="terms" element={<Legal />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
