import { toolCatalog } from './config';
import { articles, useCases } from './content';
import { englishPractice } from './english-practice';
import { publicPages } from './public-pages';
import { siteUrl } from './site';
import { utilityCatalog, utilityUrl } from './utilities';

export const sitemapUrls = [
  '',
  '/tools',
  '/utilities',
  ...utilityCatalog.map((tool) => utilityUrl(tool.id)),
  '/guides',
  englishPractice.path,
  '/use-cases',
  ...Object.keys(publicPages).map((slug) => '/' + slug),
  ...toolCatalog.map((tool) => '/tools/' + tool.id),
  ...articles.map((article) => '/guides/' + article.slug),
  ...useCases.map((useCase) => '/use-cases/' + useCase.slug),
].map((path) => siteUrl + path);
