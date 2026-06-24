import { createContext, useContext, useMemo, useState } from 'react';
import { getColumns } from '../utils/dataUtils.js';

// Global store for the uploaded dataset.
// We deliberately keep ALL data in memory (React state) so the app needs no
// backend and can be deployed as a static site on Vercel.
const DataContext = createContext(null);

export function DataProvider({ children }) {
  // The original dataset (never mutated after upload — used by "Reset").
  const [originalData, setOriginalData] = useState([]);
  // The working / cleaned dataset that every page operates on.
  const [data, setData] = useState([]);
  const [fileName, setFileName] = useState('');
  // Optional second dataset used by the Data Integration page.
  const [secondData, setSecondData] = useState([]);
  const [secondFileName, setSecondFileName] = useState('');

  // Called once on upload: stores a pristine copy and a working copy.
  function loadDataset(rows, name) {
    // Deep clone so mutating the working set never touches the original.
    const clone = rows.map((r) => ({ ...r }));
    setOriginalData(rows.map((r) => ({ ...r })));
    setData(clone);
    setFileName(name || 'dataset.csv');
  }

  // Replace the working dataset after a cleaning / transform operation.
  function updateData(rows) {
    setData(rows.map((r) => ({ ...r })));
  }

  // Restore the working dataset back to the original upload.
  function resetData() {
    setData(originalData.map((r) => ({ ...r })));
  }

  function loadSecondDataset(rows, name) {
    setSecondData(rows.map((r) => ({ ...r })));
    setSecondFileName(name || 'dataset2.csv');
  }

  const columns = useMemo(() => getColumns(data), [data]);
  const hasData = data.length > 0;

  const value = {
    data,
    originalData,
    columns,
    fileName,
    hasData,
    secondData,
    secondFileName,
    loadDataset,
    updateData,
    resetData,
    loadSecondDataset,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// Convenience hook so pages can do `const { data } = useData()`.
export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used inside <DataProvider>');
  return ctx;
}
