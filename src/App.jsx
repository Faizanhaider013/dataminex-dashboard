import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import UploadDataset from './pages/UploadDataset.jsx';
import DataExploration from './pages/DataExploration.jsx';
import DataCleaning from './pages/DataCleaning.jsx';
import OutlierDetection from './pages/OutlierDetection.jsx';
import Normalization from './pages/Normalization.jsx';
import DataVisualization from './pages/DataVisualization.jsx';
import DataIntegration from './pages/DataIntegration.jsx';
import ChiSquare from './pages/ChiSquare.jsx';
import PCAReduction from './pages/PCAReduction.jsx';
import Sampling from './pages/Sampling.jsx';
import TextCleaning from './pages/TextCleaning.jsx';

// Top-level router. Every page is rendered inside the shared dashboard Layout.
export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<UploadDataset />} />
        <Route path="/exploration" element={<DataExploration />} />
        <Route path="/cleaning" element={<DataCleaning />} />
        <Route path="/outliers" element={<OutlierDetection />} />
        <Route path="/normalization" element={<Normalization />} />
        <Route path="/visualization" element={<DataVisualization />} />
        <Route path="/integration" element={<DataIntegration />} />
        <Route path="/chi-square" element={<ChiSquare />} />
        <Route path="/pca" element={<PCAReduction />} />
        <Route path="/sampling" element={<Sampling />} />
        <Route path="/text" element={<TextCleaning />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
