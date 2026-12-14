# Naman Waliya | 3D Portfolio

Open `index.html` to preview the site. Plain HTML, CSS and JavaScript run directly in a browser. All paths are relative so a project subdirectory works too.

## Explore the 3D scene

Drag the robot left or right, or use a horizontal swipe on mobile. Click the rotation hint for a full spin. Use the pause button to stop automatic motion. With the robot focused, the left and right arrow keys turn it and Home resets it. People who request reduced motion start in manual mode.

The model, shaders and interactions are at the bottom of `script.js`, under “Orbit”. The WebGL 2 version has articulated arms, blinking eyes, live studio reflections and pointer tracking. A fallback uses 64 pre-rendered angles from `assets/turntable.webp` for rotation and `assets/orbit.webp` for the resting pose. The fallback sheet is requested only on interaction in browsers without WebGL 2.

## Make it yours

1. To change the contact email, edit the text inside `id="email"` in `index.html`. The copy button reads the displayed address.
2. At the top of `script.js`, set `linkedInURL` to your full profile URL. The LinkedIn label is inactive while this is empty.
3. Fill in `projectLinks` in the same file. A `repository` URL points the GitHub link to that project. Each `live` URL replaces the local interactive sample with a live demo link. Use full HTTPS URLs. Empty entries keep the profile link and local sample. For visitors without JavaScript, you can also replace the GitHub fallback href in each project card.
4. Review `assets/Naman-Waliya-Resume.pdf` before sharing. This one-page draft uses the portfolio details and the GitHub profile. Replace the PDF under the same name or edit the link marked RESUME in `index.html`.
5. The project covers are illustrations. To use screenshots, add them to `assets/`, find SCREENSHOTS in `index.html`, and update each image path, dimensions and alt text. Wide, centred images work best. The sample leads, dashboard figures, bilingual chat and puzzle are illustrative.

## Publish on GitHub Pages

1. Extract the archive. Put `index.html`, `style.css`, `script.js` and the complete `assets/` folder at the top level of your publishing branch, normally `main`. Keep the original filenames and folder structure. Commit the files.
2. In your repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, select your branch and **/(root)**, then click **Save**.
3. Use the URL displayed in the Pages settings. Test Download Resume and your links once it is live.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Implementation

- `index.html` contains the text, semantic sections, small SVG icons and the preview templates.
- `style.css` handles the layout, palette, animation and reduced-motion preferences.
- `script.js` handles the navigation, previews, grid and list layouts, cursor glow, copy button and particle animation.
- Manrope and Inter are included locally. Technical tags request JetBrains Mono from Google Fonts with a bundled DM Mono fallback. To avoid any third-party requests, remove the fonts.googleapis.com stylesheet from the document head. Local font licences are included in `assets/fonts/`.
- The demos stay in the browser. They require no server, account, API key, microphone or camera.
