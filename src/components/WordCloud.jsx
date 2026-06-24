import { useEffect, useRef, useState } from 'react';
import cloud from 'd3-cloud';

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6'];

// Renders a word cloud using d3-cloud for layout and plain SVG for drawing.
// `words` is an array of [word, count] pairs.
export default function WordCloud({ words = [], width = 700, height = 400 }) {
  const [placed, setPlaced] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!words.length) {
      setPlaced([]);
      return;
    }
    // Scale font sizes between 14 and 70 based on frequency.
    const counts = words.map((w) => w[1]);
    const max = Math.max(...counts);
    const min = Math.min(...counts);
    const scale = (c) => 14 + ((c - min) / (max - min || 1)) * 56;

    const layout = cloud()
      .size([width, height])
      .words(words.slice(0, 60).map(([text, count]) => ({ text, size: scale(count) })))
      .padding(3)
      .rotate(() => (Math.random() > 0.5 ? 0 : 90))
      .font('Inter, sans-serif')
      .fontSize((d) => d.size)
      .on('end', (output) => setPlaced(output));

    layout.start();
    return () => layout.stop();
  }, [words, width, height]);

  if (!words.length) {
    return <p className="text-sm text-gray-500">No words to display.</p>;
  }

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
        <g transform={`translate(${width / 2}, ${height / 2})`}>
          {placed.map((w, i) => (
            <text
              key={`${w.text}-${i}`}
              textAnchor="middle"
              transform={`translate(${w.x}, ${w.y}) rotate(${w.rotate})`}
              style={{ fontSize: w.size, fontFamily: 'Inter, sans-serif', fill: COLORS[i % COLORS.length] }}
            >
              {w.text}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
}
