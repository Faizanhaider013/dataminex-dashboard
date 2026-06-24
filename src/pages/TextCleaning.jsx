import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import Loading from '../components/Loading.jsx';
import PlotCard from '../components/PlotCard.jsx';
import WordCloud from '../components/WordCloud.jsx';
import { useData } from '../context/DataContext.jsx';
import { getColumns, isNumericColumn } from '../utils/dataUtils.js';
import { processColumn } from '../utils/textUtils.js';
import { baseLayout } from '../utils/vizUtils.js';

export default function TextCleaning() {
  const { data, hasData } = useData();
  // Candidate text columns = non-numeric columns.
  const textColumns = useMemo(
    () => (hasData ? getColumns(data).filter((c) => !isNumericColumn(data, c)) : []),
    [data, hasData]
  );
  const [col, setCol] = useState('');
  const [opts, setOpts] = useState({ doStopwords: true, doStem: true, doLemma: true });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  if (!hasData) return <NoData />;
  if (textColumns.length === 0) {
    return (
      <div className="space-y-6">
        <Alert type="warning">No text (non-numeric) columns found in this dataset.</Alert>
      </div>
    );
  }

  const selected = col || textColumns[0];

  function handleProcess() {
    setLoading(true);
    setMessage(null);
    // Defer to next tick so the loading state can render before heavy work.
    setTimeout(() => {
      try {
        const out = processColumn(data, selected, opts);
        setResult(out);
        setMessage({ type: 'success', text: `Processed "${selected}" — ${out.frequencies.length} unique tokens.` });
      } catch (err) {
        setMessage({ type: 'error', text: err.message });
      } finally {
        setLoading(false);
      }
    }, 30);
  }

  const top20 = result ? result.frequencies.slice(0, 20) : [];

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card title="Configure text cleaning">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Text column</label>
            <select className="select" value={selected} onChange={(e) => setCol(e.target.value)}>
              {textColumns.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={opts.doStopwords} onChange={(e) => setOpts({ ...opts, doStopwords: e.target.checked })} />
              Remove stopwords
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={opts.doStem} onChange={(e) => setOpts({ ...opts, doStem: e.target.checked })} />
              Apply stemming (suffix trimming)
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={opts.doLemma} onChange={(e) => setOpts({ ...opts, doLemma: e.target.checked })} />
              Apply lemmatization (base-form mapping)
            </label>
          </div>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          Pipeline: lowercase → remove punctuation → tokenize → stopwords → lemmatize → stem.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <button className="btn-primary" onClick={handleProcess} disabled={loading}>Clean text</button>
          {loading && <Loading label="Processing text..." />}
        </div>
      </Card>

      {result && (
        <>
          <Card title="Cleaned text preview" subtitle="First 5 documents after cleaning">
            <div className="space-y-2">
              {result.cleanedDocs.slice(0, 5).map((doc, i) => (
                <div key={i} className="rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                  {doc || <span className="italic text-gray-400">(empty after cleaning)</span>}
                </div>
              ))}
            </div>
          </Card>

          <Card title="Top 20 word frequencies">
            <PlotCard
              data={[{
                type: 'bar',
                orientation: 'h',
                x: top20.map((w) => w[1]).reverse(),
                y: top20.map((w) => w[0]).reverse(),
                marker: { color: '#6366f1' },
              }]}
              layout={baseLayout('Most frequent words', { height: 500, margin: { l: 110, t: 50, r: 20, b: 50 } })}
            />
          </Card>

          <Card title="Word cloud">
            <WordCloud words={result.frequencies} />
          </Card>
        </>
      )}
    </div>
  );
}
