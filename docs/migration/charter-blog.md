# Charter Yacht Blog migration

The source is MCC’s December 6, 2026 WordPress WXR export. The import includes 118 published MCC posts. Twelve drafts and three noindex fashion-theme demo posts are excluded. The four published posts with a dedicated Next.js route stay on that route. The archive links to each of those pages using its existing slug.

The first archive page uses `/charter-yacht-blog/`. Pages 2 through 12 use the legacy pagination pattern. The 114 imported articles render at their original top-level slugs. A blog-only sitemap is available at `/charter-yacht-blog/sitemap.xml`.

## Import

From the repository root, with Python, lxml, Pillow and curl installed:

```bash
python scripts/blog/import-wordpress.py /path/to/wordpress-export.xml --cache /path/to/work-cache
```

Keep the XML, which contains drafts and WordPress administrative data, and the cache outside the repository. The importer reads the published WordPress content and public page metadata. It strips editor styling, administrative metadata and active HTML, preserves article headings, text, links, captions, dates and available alt text, and makes local copies of downloadable images. Existing article routes continue to use their own layouts and metadata.

The [media inventory](charter-blog-media.json) records the source URL and the served copy for each legacy image. It lists 808 distinct source images copied into the repository, including every featured image. The archive uses pre-sized WebP thumbnails derived from their featured images. Fourteen original inline image URLs return HTTP 404 on both MCC hostnames. Those image elements are omitted from the rendered articles while surrounding text and captions are retained. The underlying photographs can be restored from the original media library or hosting backup. Two stale images were matched to the surviving original and are marked in the inventory.

## Preview and release

- Check desktop and mobile archive spacing, headings, pagination, image crops and navigation back from an article. Run the migration spec in the repository browser suite.
- At cutover, verify the public canonical host and the existing Next.js trailing-slash normalization, particularly the final status and canonical for each original WordPress URL. The migration keeps the legacy canonical strings and does not alter global routing.
- Coordinate adding the blog to shared navigation and submitting its sitemap in Search Console. Review the source-to-local media map if you choose to preserve backlinks to the old upload URLs. The existing public WordPress site remains the destination for internal links to pages that have yet to migrate.
