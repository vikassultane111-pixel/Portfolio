# Vikas Gopal Sultane | VAPT & Security Engineer

My portfolio covers web and API security, vulnerability assessment and penetration testing (VAPT), and digital forensics. It includes my experience, three projects and a downloadable résumé.

The site uses HTML, CSS and JavaScript. Images, icons, the font and the PDF are included. There is no build step.

## Preview locally

Open `index.html` in a browser. For a local web server, run the following command from the project folder and visit [localhost](http://127.0.0.1:8000/).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

## Publish on GitHub Pages

Review the résumé, email address, WhatsApp number and job details before making the repository public.

1. Create a repository. For GitHub Free, choose a public repository.
2. Upload the extracted files and the entire `assets` folder to the repository root. Commit them to `main`. Opening the repository should show `index.html` at the top level.
3. Open **Settings → Pages**. Select **Deploy from a branch**, choose **main** and **/ (root)**, then select **Save**.
4. Once deployment finishes, open the published URL in **Settings → Pages**. Check the project dialogs, theme switch and résumé download.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Edit the site

| File | What it controls |
| --- | --- |
| `index.html` | Profile, contact links, skills, career history and project descriptions |
| `styles.css` | Colors, typography, breakpoints and the fingerprint animation |
| `app.js` | Mobile navigation, theme switch, skills panel, project dialogs and email copy |
| `assets/theme.js` | Applies the saved theme before the page appears |
| `assets/Vikas-Sultane-Resume.pdf` | Replace this PDF using the same filename to update both download links |
| `assets/biometric.webp`, `assets/work.webp` and `assets/vs.svg` | Hero artwork, project illustrations and monogram |

All site resources use relative paths so the same files work under a repository subdirectory or at the domain root. Keep the [Inter font license](assets/inter-license.txt) with the bundled font.
