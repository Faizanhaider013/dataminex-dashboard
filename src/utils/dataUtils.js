// ---------------------------------------------------------------------------
// dataUtils.js
// Generic helpers for working with the in-memory dataset (array of row objects).
// ---------------------------------------------------------------------------

// Return the list of column names from the first row.
export function getColumns(data) {
  if (!data || data.length === 0) return [];
  return Object.keys(data[0]);
}

// Decide whether a single value looks numeric.
function looksNumeric(value) {
  if (value === null || value === undefined || value === '') return false;
  if (typeof value === 'number') return true;
  // Reject strings that are not pure numbers (allow leading/trailing spaces).
  const n = Number(String(value).trim());
  return !Number.isNaN(n) && String(value).trim() !== '';
}

// Convert columns that are "numeric-looking" into real JS numbers.
// A column is treated as numeric if every non-empty value parses as a number.
export function coerceNumericColumns(data) {
  if (!data || data.length === 0) return data;
  const columns = getColumns(data);

  const numericColumns = columns.filter((col) => {
    const nonEmpty = data.filter(
      (row) => row[col] !== null && row[col] !== undefined && row[col] !== ''
    );
    if (nonEmpty.length === 0) return false;
    return nonEmpty.every((row) => looksNumeric(row[col]));
  });

  return data.map((row) => {
    const newRow = { ...row };
    numericColumns.forEach((col) => {
      const v = newRow[col];
      if (v === '' || v === null || v === undefined) {
        newRow[col] = null; // keep missing values as null
      } else {
        newRow[col] = Number(String(v).trim());
      }
    });
    return newRow;
  });
}

// Is a value considered "missing"?
export function isMissing(value) {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (typeof value === 'number' && Number.isNaN(value))
  );
}

// True if the column is numeric (majority of non-missing values are numbers).
export function isNumericColumn(data, col) {
  const values = data
    .map((row) => row[col])
    .filter((v) => !isMissing(v));
  if (values.length === 0) return false;
  const numeric = values.filter((v) => typeof v === 'number' && !Number.isNaN(v));
  return numeric.length / values.length >= 0.9;
}

// Split columns into numeric and categorical buckets.
export function classifyColumns(data) {
  const columns = getColumns(data);
  const numeric = [];
  const categorical = [];
  columns.forEach((col) => {
    if (isNumericColumn(data, col)) numeric.push(col);
    else categorical.push(col);
  });
  return { numeric, categorical };
}

// Pull a numeric array for one column (missing values removed).
export function numericValues(data, col) {
  return data
    .map((row) => row[col])
    .filter((v) => typeof v === 'number' && !Number.isNaN(v));
}

// Count missing values per column.
export function missingCounts(data) {
  const columns = getColumns(data);
  const result = {};
  columns.forEach((col) => {
    result[col] = data.reduce(
      (acc, row) => acc + (isMissing(row[col]) ? 1 : 0),
      0
    );
  });
  return result;
}

// Count exact duplicate rows (rows whose JSON serialization matches).
export function duplicateCount(data) {
  const seen = new Set();
  let dupes = 0;
  data.forEach((row) => {
    const key = JSON.stringify(row);
    if (seen.has(key)) dupes += 1;
    else seen.add(key);
  });
  return dupes;
}

// Remove exact duplicate rows, keeping the first occurrence.
export function removeDuplicates(data) {
  const seen = new Set();
  const result = [];
  data.forEach((row) => {
    const key = JSON.stringify(row);
    if (!seen.has(key)) {
      seen.add(key);
      result.push(row);
    }
  });
  return result;
}

// Unique value count for a column.
export function uniqueCount(data, col) {
  const set = new Set(data.map((row) => row[col]).filter((v) => !isMissing(v)));
  return set.size;
}

// Infer a friendly type label for a column.
export function inferType(data, col) {
  if (isNumericColumn(data, col)) return 'numeric';
  const values = data.map((r) => r[col]).filter((v) => !isMissing(v));
  const bools = values.filter(
    (v) => v === true || v === false || v === 'true' || v === 'false'
  );
  if (values.length > 0 && bools.length === values.length) return 'boolean';
  return 'categorical';
}

// Dataset shape as { rows, cols }.
export function getShape(data) {
  return { rows: data.length, cols: getColumns(data).length };
}
