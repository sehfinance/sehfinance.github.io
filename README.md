# SEH.FINANCE | Money Toolkit

A standalone, mobile-friendly financial literacy toolkit for Brunei. This export is based on the latest deployed version (v3), including the original-versus-extra loan repayment comparison and optional lump-sum principal payment.

## Files
- `index.html` — interface and structure
- `style.css` — SEH.FINANCE design and mobile layouts
- `app.js` — calculator inputs, calculations, comparisons and sharing
- `icon.svg` — favicon
- `.nojekyll` — serves these files as a static site on GitHub Pages

No build, framework, backend, API key, database or ChatGPT account is required. All financial calculations run locally in the visitor's browser. The original hosted site is not modified by exporting this copy.

## Publish on GitHub Pages
1. Sign in to GitHub and create a public repository, for example `seh-finance-toolkit`. A public repository is suitable for GitHub Free; its source code is visible to anyone.
2. Unzip the exported ZIP. Upload all of its contents to the root of the repository's `main` branch. Do not upload the ZIP itself or nest the files in an extra folder. Commit the files.
3. In the repository, open **Settings > Pages**.
4. Under Build and deployment, select **Deploy from a branch**. Select **main** and **/(root)**, then Save.
5. Wait for the Pages URL to appear in Settings. It will generally look like `https://YOUR-USERNAME.github.io/seh-finance-toolkit/` for a repository of that name. If the repository is instead named `YOUR-USERNAME.github.io`, the site can use the default root URL.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Connect a custom domain (optional)
To replace the GitHub URL, purchase a domain you control, such as seh.finance if available. For a dedicated calculator subdomain:

1. Under GitHub repository Settings > Pages, set the custom domain to the actual subdomain you own (e.g. tools.seh.finance).
2. In your registrar's DNS settings (e.g. Namecheap Advanced DNS), create a CNAME record for host `tools` pointing to `YOUR-USERNAME.github.io` (replace the placeholder; don't add a repository path or protocol).
3. Wait for DNS validation, and enable **Enforce HTTPS** when GitHub offers it. Use GitHub's official domain verification instructions for additional protection.
4. Share your branded HTTPS URL in Instagram. Do not add a custom domain to this project until you control it.

For apex domains such as seh.finance itself, follow the separate apex-domain instructions in GitHub's guide rather than using the subdomain DNS record above.
Official guide: https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site

## Test the loan calculator
Amount: BND30,000; annual rate: 4.5%; 7 years; extra monthly: BND100; one-off: BND0.
- Original monthly payment: BND417.00
- Revised monthly payment: BND517.00
- Original interest/profit: BND5,028.41
- Revised interest/profit: BND3,894.85
- Estimated savings: BND1,133.56; 18 months earlier

The loan model assumes fixed reducing-balance financing, month-end monthly payments and extra principal repayments. Actual lender terms, fees, flat-rate financing and early settlement rules may differ. Salary contribution rates are user-entered.

To test on a local computer, open index.html in a browser. To use a secure-context feature such as clipboard sharing, deploy via HTTPS or use a localhost server.
