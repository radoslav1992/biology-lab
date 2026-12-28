// The slide tray: every interactive tool, grouped the way a class looks for it. The tint of a slide's frosted end follows its group.
import { catalog } from './catalog.mjs';
import { hasSpecimen } from './specimens.mjs';

export const trayGroups = [
  { id: 'cells', title: 'Cells', note: 'Structure, transport and growth', tools: ['/cells/3d/', '/cells/', '/cells/label-the-cell/', '/tools/water-potential/', '/tools/cell-size/', '/tools/bacterial-growth/'] },
  { id: 'genetics', title: 'Genetics and DNA', note: 'Crosses, codons and allele frequencies', tools: ['/punnett-square-calculator/', '/dna-transcription-translation/', '/codon-chart/', '/hardy-weinberg-calculator/', '/tools/chi-square-test/'] },
  { id: 'ecology', title: 'Ecology', note: 'Populations and energy', tools: ['/population-growth-calculator/', '/tools/energy-pyramid/', '/tools/predator-prey/'] },
  { id: 'lab', title: 'Lab math', note: 'Enzymes, dilutions and microscopy', tools: ['/tools/enzyme-kinetics/', '/tools/dilution-calculator/', '/tools/magnification-calculator/'] },
];
/** A catalog entry is a slide when it has a specimen; the rest (worksheets, practice, notes) are plain links. */
export const isSlide = href => hasSpecimen(href);
// A tool added to the catalog but not to a group still gets onto the tray, with the lab math slides.
const placed = new Set(trayGroups.flatMap(g => g.tools));
for (const t of catalog) if (isSlide(t.href) && !placed.has(t.href)) trayGroups[3].tools.push(t.href);
export const frostFor = href => trayGroups.find(g => g.tools.includes(href))?.id ?? 'lab';
