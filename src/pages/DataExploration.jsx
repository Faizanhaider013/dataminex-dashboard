import { useMemo, useState } from 'react';
import { Rows3, Columns3, Hash, Type, CircleSlash, CopyX } from 'lucide-react';
import Card from '../components/Card.jsx';
import StatCard from '../components/StatCard.jsx';
import NoData from '../components/NoData.jsx';
import PlotCard from '../components/PlotCard.jsx';
import { useData } from '../context/DataContext.jsx';
import {
  classifyColumns,
  missingCounts,
  duplicateCount,
  uniqueCount,
  numericValues,
} from '../utils/dataUtils.js';
import { summaryStatistics } from '../utils/statsUtils.js';
import { baseLayout, valueCounts } from '../utils/vizUtils.js';

export default function DataExploration() {
  const { data, hasData } = useData();
  const { numeric, categorical } = useMemo(
    () => (hasData ? classifyColumns(data) : { numeric: [], categorical: [] }),
    [data, hasData]
  );
  const [distCol, setDistCol] = useState('');

  if (!hasData) return <NoData />;

  const missing = missingCounts(data);
  const dupes = duplicateCount(data);
  const stats = summaryStatistics(data);
  const selected = distCol || numeric[0] || categorical[0];
  const isNumericSel = numeric.includes(selected);

  // Build the distribution chart for the selected column.
  const distTrace = isNumericSel
    ? [{ type: 'histogram', x: numericValues(data, selected), marker: { color: '#6366f1' } }]
    : (() => {
        const vc = valueCounts(data, selected, 20);
        return [{ type: 'bar', x: vc.labels, y: vc.counts, marker: { color: '#6366f1' } }];
      })();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Rows" value={data.length.toLocaleString()} icon={Rows3} accent="brand" />
        <StatCard label="Columns" value={numeric.length + categorical.length} icon={Columns3} accent="accent" />
        <StatCard label="Numeric" value={numeric.length} icon={Hash} accent="brand" />
        <StatCard label="Categorical" value={categorical.length} icon={Type} accent="grape" />
        <StatCard
          label="Total missing"
          value={Object.values(missing).reduce((a, b) => a + b, 0)}
          icon={CircleSlash}
          accent="amber"
        />
        <StatCard label="Duplicate rows" value={dupes} icon={CopyX} accent={dupes ? 'red' : 'green'} />
      </div>

      <Card title="Raw distribution" subtitle="Pick any column to see how its values are distributed">
        <select className="select mb-4 max-w-xs" value={selected} onChange={(e) => setDistCol(e.target.value)}>
          <optgroup label="Numeric">
            {numeric.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </optgroup>
          <optgroup label="Categorical">
            {categorical.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </optgroup>
        </select>
        <PlotCard data={distTrace} layout={baseLayout(`Distribution of ${selected}`)} />
      </Card>

      <Card title="Descriptive statistics" subtitle="Numeric columns">
        {stats.length === 0 ? (
          <p className="text-sm text-gray-500">No numeric columns.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Column', 'Count', 'Mean', 'Std', 'Min', 'Q1', 'Median', 'Q3', 'Max'].map((h) => (
                    <th key={h} className="px-3 py-2 text-left font-semibold text-gray-700">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {stats.map((s) => (
                  <tr key={s.column} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-800">{s.column}</td>
                    <td className="px-3 py-2">{s.count}</td>
                    <td className="px-3 py-2">{s.mean}</td>
                    <td className="px-3 py-2">{s.std}</td>
                    <td className="px-3 py-2">{s.min}</td>
                    <td className="px-3 py-2">{s.q1}</td>
                    <td className="px-3 py-2">{s.median}</td>
                    <td className="px-3 py-2">{s.q3}</td>
                    <td className="px-3 py-2">{s.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Missing values by column">
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">Column</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">Missing</th>
                  <th className="px-3 py-2 text-left font-semibold text-gray-700">% Missing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {Object.entries(missing).map(([col, count]) => (
                  <tr key={col} className="hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-800">{col}</td>
                    <td className="px-3 py-2">{count}</td>
                    <td className="px-3 py-2">{((count / data.length) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Unique values" subtitle="Categorical columns">
          {categorical.length === 0 ? (
            <p className="text-sm text-gray-500">No categorical columns.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-gray-200">
              <table className="min-w-full divide-y divide-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">Column</th>
                    <th className="px-3 py-2 text-left font-semibold text-gray-700">Unique values</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categorical.map((col) => (
                    <tr key={col} className="hover:bg-gray-50">
                      <td className="px-3 py-2 font-medium text-gray-800">{col}</td>
                      <td className="px-3 py-2">{uniqueCount(data, col)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
