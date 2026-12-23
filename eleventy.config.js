import markdownItFootnote from 'markdown-it-footnote';
import Shiki from '@shikijs/markdown-it';
import { feedPlugin } from '@11ty/eleventy-plugin-rss';

export default async function (eleventyConfig) {
  // Footnotes, plus syntax highlighting with a light/dark theme pair
  const shiki = await Shiki({ themes: { light: 'github-light', dark: 'github-dark' } });
  eleventyConfig.amendLibrary('md', (mdLib) => mdLib.use(markdownItFootnote).use(shiki));

  eleventyConfig.setOutputDirectory('dist');
  eleventyConfig.addPassthroughCopy('static');
  eleventyConfig.ignores.add('README.md');
  eleventyConfig.ignores.add('astro-*/**');

  // Blog posts, newest first
  eleventyConfig.addCollection('posts', (collectionApi) => collectionApi.getFilteredByGlob('posts/*.md').reverse());

  eleventyConfig.addFilter('isoDate', (date) => new Date(date).toISOString().slice(0, 10));
  eleventyConfig.addFilter('readableDate', (date) =>
    new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    })
  );

  eleventyConfig.addPlugin(feedPlugin, {
    type: 'atom',
    outputPath: '/feed.xml',
    collection: { name: 'posts', limit: 20 },
    metadata: {
      language: 'en',
      title: 'Vincent Emonet',
      subtitle: 'Posts by Vincent Emonet.',
      base: 'https://vemonet.github.io/',
      author: { name: 'Vincent Emonet' },
    },
  });
}
