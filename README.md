# Social Media Writer (OpenRouter + GPT‑4o mini + Flux)

A small web app that lets you enter **keywords or a short phrase**, then uses **OpenRouter** to:

- generate a **title**
- generate a **subtitle**
- generate **social media text with emojis**
- generate a **matching image** (Flux)

The UI is a single page with a modern card layout and a footer:

> **Powered by: Benny MAK**

---

## 1. Requirements

- **Node.js 18+** (for the built‑in `fetch` API in Node)
- An **OpenRouter API key** from [`https://openrouter.ai`](https://openrouter.ai)

---

## 2. Install dependencies

Open a terminal in this folder:

```bash
cd "c:\WAH\My Document\temp\cursor-learning\english lecture website-example"
npm install
```

This will install:

- `express`
- `cors`
- `dotenv`

---

## 3. Configure your OpenRouter API key

Create a `.env` file next to `server.js`:

```bash
cd "c:\WAH\My Document\temp\cursor-learning\english lecture website-example"
notepad .env
```

Put this line inside (replace `YOUR_KEY_HERE` with your real key):

```bash
OPENROUTER_API_KEY=YOUR_KEY_HERE
```

Save and close the file.

> **Important**: Never commit or share your real API key.

---

## 4. Run the app

In your terminal:

```bash
cd "c:\WAH\My Document\temp\cursor-learning\english lecture website-example"
npm start
```

You should see something like:

```text
Social Media Writer running at http://localhost:3000
```

Open a browser and visit:

```text
http://localhost:3000
```

---

## 5. How it works

- The **front‑end** is in `public/`:
  - `index.html` – layout and form
  - `style.css` – modern glass‑style UI
  - `app.js` – calls the backend and updates the page
- The **backend** is `server.js`:
  - `POST /api/generate`
    - Calls `openai/gpt-4o-mini` on OpenRouter to create:
      - `title`
      - `subtitle`
      - `text` (social post with emojis)
    - Then calls `black-forest-labs/flux-1-schnell` with `modalities: ["image"]` to create an image that matches the post.
    - Returns JSON with `title`, `subtitle`, `text`, and `imageUrl` (base64 data URL or hosted URL depending on model behavior).

If anything fails (e.g. missing API key), the app shows a friendly error message in the status area.

---

## 6. Customization ideas

- Add a dropdown for platform (Instagram, LinkedIn, X) and include that info in the GPT prompt.
- Add a "tone" selector (playful, professional, bold) to control voice.
- Let users copy the generated text with a single click.
- Allow downloading the generated image as a `.png`.

