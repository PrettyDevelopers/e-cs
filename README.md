# Environmental Control Systems website (static build)

Static HTML, CSS and JavaScript for www.e-cs.com.au, configured for IIS 10. No build step and no CMS: the files in this repository are the site.

## Structure

```
/index.html                               Home
/foam-dust-suppression-system-wa/         Foam Dust Suppression Systems
/foam-dust-suppression-wa/                How foam works
/mobile-foam-dust-suppression-system/     Mobile Foam System
/dust-chem-76-foaming-agent/              DUST-CHEM 76
/foam-for-underground-coal/               Foam for Underground Coal
/crete-away/                              Crete-Away+ landing page and shop
/industries/                              Industries
/dust-control-solutions-wa/               About, news, references, videos
/contact-us/                              Contact
/404.html                                 Not found page
/assets/css/site.css                      All styles
/assets/js/site.js                        All behaviour (no libraries)
/assets/img, /assets/video                Optimised WebP images, MP4 loops
/web.config                               IIS configuration
/sitemap.xml, /robots.txt
```

Each page is a folder with an `index.html`, so addresses have no file extension.

## URLs kept and redirected

Six existing addresses are kept unchanged. Four new pages are added. `web.config` 301-redirects the old addresses that were merged:

| Old address | Now goes to |
|---|---|
| /how-is-foam-produced-and-supplied | /foam-dust-suppression-system-wa/ |
| /dust-suppression-methods-wa | /foam-dust-suppression-system-wa/ |
| /videos | /dust-control-solutions-wa/#videos |
| /news-and-references | /dust-control-solutions-wa/#news |
| /website-development/ | / |

## Deploying to IIS

1. Point the IIS site at this folder (or copy the contents into the site root).
2. The IIS **URL Rewrite** module must be installed. Without it `web.config` causes a 500.19 error. If it is not available, delete the `<rewrite>` section.
3. Static content compression should be enabled on the server.
4. Before replacing the current site, copy its `/media`, `/pdf` and `/Scans` folders into the new root so existing PDF and image links from other websites keep working.
5. After go-live, submit `https://www.e-cs.com.au/sitemap.xml` in Google Search Console.

No application pool recycle or IIS restart is needed for a static file deployment.

## Things to finish before launch

- **Forms.** There is no server-side form handler. The contact form, the Crete-Away+ enquiry form and the cart order request open the visitor's email app with the details filled in, addressed to info@e-cs.com.au. Replace with a real form endpoint when one is available (see `onSubmit` in `site.js`).
- **Payment.** The Crete-Away+ cart sends an order request only. No online payment is taken.
- **Placeholders in square brackets** mark content ECS still needs to supply: DUST-CHEM 76 data sheets and pack sizes, the Crete-Away+ applicator pump pricing and Safety Data Sheet, and the source of the coal research figures.
- **Images.** The 200 L Crete-Away+ drum is an illustration and the 5 L uses the 20 L pack photo until product photographs are supplied. Client names are set in type until logo files and permissions are supplied.
- **Analytics.** No analytics tag is included. Add GA4 or Google Tag Manager, and extend the Content-Security-Policy header in `web.config` to allow it.
- **Fonts** load from Google Fonts.
