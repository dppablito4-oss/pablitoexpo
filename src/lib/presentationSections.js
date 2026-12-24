export function convertNasaToSections(nasa = {}) {
  return [
    {
      id: 'legacy-hero',
      bgImage: nasa.heroBgImage || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072',
      height: nasa.heroHeight || 100,
      elements: [
        { id: 'legacy-title', type: 'text', content: nasa.heroTitle || 'TÍTULO PRINCIPAL',
          x: 5, y: 28, w: 90, h: 22,
          style: { fontSize: 72, fontWeight: '900', color: '#ffffff', textAlign: 'center', textTransform: 'uppercase' } },
        { id: 'legacy-subtitle', type: 'text', content: nasa.heroSubtitle || 'Subtítulo de la presentación.',
          x: 15, y: 56, w: 70, h: 12,
          style: { fontSize: 22, fontWeight: '300', color: '#bbbbbb', textAlign: 'left' } },
      ],
    },
    {
      id: 'legacy-about',
      bgImage: nasa.aboutBgImage || '',
      height: nasa.aboutHeight || 100,
      elements: [
        { id: 'legacy-heading', type: 'text', content: nasa.aboutHeading || 'Misión Principal',
          x: 5, y: 20, w: 44, h: 20,
          style: { fontSize: 48, fontWeight: '700', color: '#ffffff' } },
        { id: 'legacy-body', type: 'text', content: nasa.aboutText || 'Descripción de la misión.',
          x: 52, y: 22, w: 43, h: 55,
          style: { fontSize: 18, fontWeight: '300', color: '#cccccc' } },
      ],
    },
    {
      id: 'legacy-stats',
      bgImage: nasa.statsBgImage || '',
      height: nasa.statsHeight || 100,
      elements: (nasa.features || [
        { val: '100%', title: 'DATO 1', desc: 'Descripción' },
        { val: '+24h', title: 'DATO 2', desc: 'Descripción' },
        { val: 'MAX',  title: 'DATO 3', desc: 'Descripción' },
      ]).map((f, i) => ({
        id: `legacy-metric-${i}`, type: 'metric',
        val: f.val, title: f.title, desc: f.desc,
        x: 3 + i * 32, y: 20, w: 30, h: 55,
        style: { fontSize: 72 },
      })),
    },
  ];
}

// Read stored slides without changing or writing back the original document.
export function readPresentationSections(slidesData) {
  if (Array.isArray(slidesData?.sections)) return slidesData.sections;
  if (slidesData?.nasa) return convertNasaToSections(slidesData.nasa);
  return null;
}
