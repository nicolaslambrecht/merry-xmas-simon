# 🎁 Secret Santa gift page

A one-page Christmas surprise: fairy lights, swinging baubles, snowy trees, a red present that shakes and bursts
open with fireworks and confetti, and an ACE (Mechelen) gift card that spins out and flips to reveal the code
once the secret word is entered.

The gift card code is **never stored in plain text**. `payload.js` holds it encrypted with AES-256-GCM, using a key
derived from your secret word (PBKDF2-SHA256, 600k iterations). Anyone can read the repo, but they only see gibberish.

## Step by step: make it live

### 1. Put in the real gift card code (on your PC)
1. Open PowerShell in this folder and start a local server (leave it running):
   ```powershell
   python -m http.server 8123
   ```
2. In your browser, open <http://localhost:8123/tools/encrypt.html>.
3. Fill in the code, the amount, your message, your name and a **secret word** (3+ random words, e.g. `purple tractor waffle`).
4. Click **Encrypt**, then **Download payload.js**.
5. Replace the `payload.js` in this folder with the downloaded one. The current one is a demo (`jingle bells`).
6. Optional: change `hint` (and the title) at the top of `app.js`.
7. Open <http://localhost:8123/> and test with your secret word. Press Ctrl+F5 if you still see the demo.
8. Stop the server with Ctrl+C.

### 2. Create the GitHub repository
1. Go to <https://github.com/new> (sign in or create an account).
2. Repository name: **`<your-username>.github.io`**, set it to **Public**, and don't add a README.
   - If you already have a `<username>.github.io` site, use any other name (e.g. `merry-xmas`).
     The site is then at `https://<username>.github.io/merry-xmas/`.
3. Click **Create repository**.

### 3. Push the files
In PowerShell, in this folder:
```powershell
git init
git add .
git commit -m "Christmas gift page"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
A GitHub login window opens on the first push. Before committing, check `git status` and make sure only the
encrypted `payload.js` is in there, never a file with the plain code.

### 4. Turn on GitHub Pages
1. In the repo, go to **Settings → Pages**.
2. Under "Build and deployment": Source **Deploy from a branch**, Branch **main**, folder **/ (root)**, then **Save**.
3. After 1–2 minutes, the link is shown at the top of that page (`https://<username>.github.io`).

### 5. Test, then give it away
1. Open the link on your own phone and unlock it with the secret word.
2. Send Simon the link, and give him the secret word **separately** (e.g. written in his Christmas card).
3. After he has used the code, delete the repo (Settings → bottom → Delete) or replace `payload.js`.

## Safety checklist
- Only commit the **encrypted** `payload.js`. If the plain code ever gets committed, ask the store for a new code;
  git history keeps it forever.
- Use a strong secret word, not his name or birthday. The encrypted file is public, so a weak word can be guessed.
- Case and extra spaces in the secret word don't matter.
- `tools/encrypt.html` is safe to commit: it contains no secrets, only the form.
