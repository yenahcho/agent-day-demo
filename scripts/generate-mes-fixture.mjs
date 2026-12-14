import { readFile, writeFile } from 'node:fs/promises';

const source = new URL('../data/manufacturing_defect_dataset.csv', import.meta.url);
const target = new URL('../mocks/api/__files/quality-batches.json', import.meta.url);
const [header, ...lines] = (await readFile(source, 'utf8')).trimEnd().split(/\r?\n/);
const columns = header.split(',');
const indices = ['QualityScore', 'DefectRate', 'DefectStatus'].map((name) => {
  const index = columns.indexOf(name);
  if (index < 0) throw new Error(`Missing column: ${name}`);
  return index;
});

// The source has only unquoted numeric cells.
const batches = lines.map((line, index) => {
  const cells = line.split(',');
  const [qualityScore, defectRate, defectStatus] = indices.map((column) =>
    cells[column]?.trim() ? Number(cells[column]) : NaN,
  );
  if (cells.length !== columns.length || !Number.isFinite(qualityScore)
      || !Number.isFinite(defectRate) || ![0, 1].includes(defectStatus)) {
    throw new Error(`Invalid quality values on CSV line ${index + 2}`);
  }
  return { batchId: `BATCH-${String(index + 1).padStart(4, '0')}`, qualityScore, defectRate, defectStatus };
});

await writeFile(target, `{"batches":[\n${batches.map((batch) => JSON.stringify(batch)).join(',\n')}\n]}\n`);
