import { toolCatalog, toolCategories } from './config';
import { utilityCatalog } from './utilities';

// Shared catalog for all public tool pickers, including free local utilities.
export const allTools = [
  ...toolCatalog,
  ...utilityCatalog.map(tool => ({ ...tool, category: 'Free utilities' as const })),
];
export const allToolCategories = [...toolCategories, 'Free utilities'] as const;
