# The Cake House by Murshida

A premium, mobile-first cake website with a product catalogue, WhatsApp ordering, a custom cake request form and a JSON-backed admin panel.

## Stack
- Static HTML, CSS and vanilla JavaScript
- `data/products.json` as the product database
- Vercel serverless API to read/update the JSON file through GitHub Contents API

## Deploy
1. Import this repository into Vercel.
2. Add these environment variables:
   - `GITHUB_TOKEN`: a GitHub token with Contents read/write access to this repository.
   - `ADMIN_KEY`: a long, private admin password/key.
   - `WHATSAPP_NUMBER`: business WhatsApp number in international format, digits only (for example, country code + number; do not include + or spaces).
3. Deploy. The site is served from the repository root.
4. Open `/admin.html`, enter the `ADMIN_KEY`, and manage products.\n5. Customers can browse `/menu.html` or submit a custom cake request at `/custom-order.html`. Custom requests open WhatsApp with the submitted details; Murshida confirms availability and pricing directly.

The admin API commits product changes to `data/products.json`, so updates are shared with all visitors after the site redeploys. Never put the GitHub token in frontend code.

## Before launch
- Set the real WhatsApp number in Vercel environment variables.
- Replace sample cake names, prices and photos with Murshida's actual menu and product photography.
- Change the sample product details and prices to match the business.
