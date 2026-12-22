// Loads the code of a demo when it is about to scroll into view. Until then, and
// without JavaScript, the demo is a picture marked `inert`.

const load: Record<string, () => Promise<{ start: (root: HTMLElement) => void }>> = {
  doco: () => import('../demos/doco.ts'),
  aldren: () => import('../demos/aldren.ts'),
  keybosho: () => import('../demos/keybosho.ts'),
  frenmot: () => import('../demos/frenmot.ts'),
  atmoxis: () => import('../demos/atmoxis.ts'),
};

const near = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      const root = target as HTMLElement;
      void load[root.dataset.demo!]?.().then((demo) => {
        demo.start(root);
        // Until now it was a picture, and its buttons could not be reached.
        root.inert = false;
      });
    }
  },
  { rootMargin: '500px 0px' },
);
for (const el of document.querySelectorAll('[data-demo]')) near.observe(el);
