export default {
  layout: 'post.html',
  wide: true,

  // Fail the build on a malformed post front matter, rather than shipping it
  eleventyDataSchema(data) {
    if (!data.page?.inputPath?.endsWith('.md')) return;
    const where = data.page.inputPath;
    const str = (field) => typeof data[field] === 'string' && data[field].trim().length > 0;

    if (!str('title')) throw new Error(`${where}: front matter needs a non-empty "title"`);
    if (!str('description')) throw new Error(`${where}: front matter needs a non-empty "description"`);
    if (!data.date) throw new Error(`${where}: front matter needs a "date" (YYYY-MM-DD)`);
    if (data.lang !== undefined && !str('lang'))
      throw new Error(`${where}: "lang" must be a non-empty string when present`);
  },
};
