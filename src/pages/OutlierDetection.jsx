import { useState, useMemo } from 'react';
import Card from '../components/Card.jsx';
import Alert from '../components/Alert.jsx';
import NoData from '../components/NoData.jsx';
import StatCard from '../components/StatCard.jsx';
import PlotCard from '../components/PlotCard.jsx';
import { useData } from '../context/DataContext.jsx';
import { classifyColumns, numericValues } from '../utils/dataUtils.js';
import { detectOutliers, removeOutliers, applyDomainConstraint } from '../utils/cleaningUtils.js';
import { baseLayout } from '../utils/vizUtils.js';
import { round as r } from '../utils/statsUtils.js';

// Pre-defined real-world constraints the user can apply with one click.
const DOMAIN_RULES = [
  { key: 'age', label: 'Age (0–100)', min: 0, max: 100 },
  { key: 'marks', label: 'Marks (0–100)', min: 0, max: 100 },
  { key: 'income', label: 'Income / Price (≥ 0)', min: 0, max: null },
];

export default function OutlierDetection() {
  const { data, hasData, updateData } = useData();
  const { numeric } = useMemo(
    () => (hasData ? classifyColumns(data) : { numeric: [] }),
    [data, hasData]
  );
  const [col, setCol] = useState('');
  const [message, setMessage] = useState(null);

  if (!hasData) return <NoData />;
  if (numeric.length === 0) {
    return (
      <div className="space-y-6">
        <Alert type="warning">No numeric columns available for outlier analysis.</Alert>
      </div>
    );
  }

  const selected = col || numeric[0];
  const stats = detectOutliers(data, selected);
  const values = numericValues(data, selected);

  function handleRemove() {
    const before = data.length;
    const cleaned = removeOutliers(data, selected);
    updateData(cleaned);
    setMessage({ type: 'success', text: `Removed ${before - cleaned.length} outlier row(s) from "${selected}".` });
  }

  function handleDomain(rule) {
    const before = data.length;
    const cleaned = applyDomainConstraint(data, selected, rule.min, rule.max);
    updateData(cleaned);
    setMessage({
      type: 'success',
      text: `Applied "${rule.label}" to "${selected}". Removed ${before - cleaned.length} row(s).`,
    });
  }

  return (
    <div className="space-y-6">
      {message && <Alert type={message.type}>{message.text}</Alert>}

      <Card title="Select numeric column">
        <select className="select max-w-xs" value={selected} onChange={(e) => setCol(e.target.value)}>
          {numeric.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Q1" value={r(stats.q1)} />
        <StatCard label="Q3" value={r(stats.q3)} />
        <StatCard label="IQR" value={r(stats.iqr)} />
        <StatCard label="Lower bound" value={r(stats.lower)} />
        <StatCard label="Upper bound" value={r(stats.upper)} />
        <StatCard label="Outliers" value={stats.count} accent={stats.count ? 'red' : 'green'} />
      </div>

      <Card title={`Box plot — ${selected}`}>
        <PlotCard
          data={[
            {
              type: 'box',
              y: values,
              name: selected,
              boxpoints: 'outliers',
              marker: { color: '#6366f1' },
              boxmean: true,
            },
          ]}
          layout={baseLayout(`Box plot of ${selected}`)}
        />
        <button className="btn-danger mt-4" onClick={handleRemove} disabled={stats.count === 0}>
          Remove outliers (IQR)
        </button>
      </Card>

      <Card
        title="Domain constraints"
        subtitle={`Apply a real-world valid range to "${selected}". Rows outside the range are removed.`}
      >
        <div className="flex flex-wrap gap-2">
          {DOMAIN_RULES.map((rule) => (
            <button key={rule.key} className="btn-secondary" onClick={() => handleDomain(rule)}>
              {rule.label}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
