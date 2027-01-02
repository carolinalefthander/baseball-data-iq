# Baseball Data IQ website

For baseballdataiq.com. Started as a copy of the one-page site at carolinalefthander.com, rebuilt as plain files with no build step.

- `index.html`: the page and its words
- `site.js`: menu, scrolling ladder, lineup toggle, contact form
- `assets/`: styles, logo, icon and share picture. `reports/`: the three sample PDFs
- `form/contact-form.gs`: sends contact form messages to info@. Until it is deployed and its link is in `site.js`, the form opens an email instead

Changed from the original: the outside form service, tracking script and Google Analytics tag are gone, the Instagram link is @baseballreeliq, and sections no longer fade in. The site name, logo, icon and share picture now say Baseball Data IQ. The sample PDFs still say Carolina Lefthander LLC, the company behind it. Headlines use the Archivo font (`assets/archivo.woff2`, open licence), which the original named but never loaded.
