---
title: Playground
---

# Playground

Try Transvision in a small Angular app running in your browser. It uses an in-memory translation provider with two namespaces (`home` and `cart`) and two languages (`en` and `fr`). One message exists only in English, so you can see the fallback and QA behavior.

## Try it

1. Click the floating dev tools button.
2. Switch to **Inspect** to see the key of each translated element.
3. Use the language switcher to change to French, and use the count stepper to see the plural form change.
4. Switch to **QA** to flag the message that has no text in French (`home.tagline` exists only in English).
5. Switch to **Edit**, click a message and change its text in the overlay.

<div class="playground-embed">
  <iframe
    src="/transvision/playground-app/"
    title="Transvision playground"
    loading="lazy"
  ></iframe>
</div>

<a href="/transvision/playground-app/" target="_blank" rel="noopener">Open the playground in a new tab</a> · [Edit the source in StackBlitz](https://stackblitz.com/github/Ibrahimkrrt/transvision/tree/main/examples/playground?file=src/app/app.ts)

The embed runs the playground built from the `main` branch against the library at the same commit.

<style scoped>
.playground-embed {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 3;
  min-height: 480px;
  margin: 1.5rem 0;
}

.playground-embed iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
}
</style>
