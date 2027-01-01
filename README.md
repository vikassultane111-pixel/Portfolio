# Vikas Sultane | Security Engineer

I test web applications, APIs, and Android apps. This portfolio covers my work in application security, penetration testing, and digital forensics.

## Projects

- [DecoderX Toolkit](https://decoderx.pages.dev) converts text between common formats in the browser.
- [StudyBookStore](https://studybookstore.pages.dev/) lets readers find books, read PDFs, and request titles without an account.
- [MetaDrishti](https://metadrishti.pages.dev/) lets people inspect and compare file metadata locally. The Advanced Metadata Remover strips sensitive tags from images before sharing.
- **API security test suite** covers permissions for students, faculty, and administrators across institutions.
- **Microstrip patch antenna** was my final engineering project for IoT gateways.

The site uses plain HTML, CSS, and JavaScript. It includes local fonts, artwork, and a one-page PDF résumé. No build step or API keys are required.

## Preview locally

Open `index.html` in a browser. For a local web server, run the following command from the project folder and visit [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Publish on GitHub Pages

Review the résumé, email address, WhatsApp number and job details before making the repository public.

1. Choose a GitHub repository that supports Pages.
2. Extract the ZIP. Upload the top-level files and the entire `assets` folder to the repository root. Commit them to `main`. Opening the repository should show `index.html` at the top level.
3. Open **Settings → Pages**. Select **Deploy from a branch**, choose **main** and **/ (root)**, then select **Save**.
4. Once deployment finishes, open the published URL in **Settings → Pages**. Check the project dialogs, skill search, theme switch, and résumé download.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Edit the site

| File | What it controls |
| --- | --- |
| `index.html` | Profile, contact links, skills, career history and project descriptions |
| `styles.css` | Colors, typography, breakpoints and the fingerprint animation |
| `app.js` | Mobile navigation, theme switch, skill search and filters, project dialogs, and the email copy button |
| `assets/theme.js` | Applies the saved theme before the page appears |
| `assets/Vikas-Sultane-Resume.pdf` | Replace this PDF using the same filename to update both download links |
| `assets/biometric.webp`, `assets/metadrishti.webp`, `assets/work.webp`, and `assets/vs.svg` | Hero artwork, project illustrations and monogram |

To add a skill, edit the list in the relevant `<article class="skill-group">` in `index.html`. The desktop menu and mobile picker both use `data-label`. Use `data-terms` for optional search aliases. Each group has one of three section names, `skills`, `tools`, or `standards`. Use **View all** to see every topic in the selected section, or search across all 19 topics.

All site resources use relative paths so the same files work under a repository subdirectory or at the domain root. Keep the [Inter font license](assets/inter-license.txt) with the bundled font.
