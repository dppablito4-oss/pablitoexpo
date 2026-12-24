import { describe, expect, it, vi } from 'vitest';
import { findPresentation } from '../findPresentation';
import { convertNasaToSections, readPresentationSections } from '../presentationSections';

const id = '313a35dd-b8be-44a1-ab4c-1a9b35369b79';
const slug = 'misiones-espaciales';

function mockQuery(result) {
  const query = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(result),
  };
  return { client: { from: vi.fn().mockReturnValue(query) }, query };
}

describe('findPresentation', () => {
  it('busca por slug y conserva la URL actual', async () => {
    const data = { id, slug };
    const { client, query } = mockQuery({ data, error: null });

    expect(await findPresentation(client, slug)).toEqual({ data, error: null, canonicalSlug: null });
    expect(client.from).toHaveBeenCalledWith('presentations');
    expect(query.select).toHaveBeenCalledWith('*');
    expect(query.eq).toHaveBeenCalledWith('slug', slug);
  });

  it('resuelve un enlace con UUID a su slug', async () => {
    const data = { id, slug };
    const { client, query } = mockQuery({ data, error: null });

    expect(await findPresentation(client, id)).toEqual({ data, error: null, canonicalSlug: slug });
    expect(query.eq).toHaveBeenCalledWith('id', id);
  });

  it('conserva enlaces por UUID sin un slug distinto', async () => {
    for (const storedSlug of [null, id]) {
      const data = { id, slug: storedSlug };
      const { client } = mockQuery({ data, error: null });

      expect(await findPresentation(client, id)).toEqual({ data, error: null, canonicalSlug: null });
    }
  });

  it('devuelve el error sin sugerir una redirección', async () => {
    const result = { data: null, error: { code: 'PGRST116' } };
    const { client } = mockQuery(result);

    expect(await findPresentation(client, id)).toEqual({ ...result, canonicalSlug: null });
  });
});

describe('readPresentationSections', () => {
  it('prefiere las secciones guardadas, incluso cuando la lista está vacía', () => {
    const nasa = { heroTitle: 'Título anterior' };
    const sections = [{ id: 'intro', elements: [{ type: 'text', content: 'Título actual' }] }];

    expect(readPresentationSections({ sections, nasa })).toBe(sections);
    expect(readPresentationSections({ sections: [], nasa })).toEqual([]);
  });

  it('convierte el contenido NASA con posiciones e identificadores estables', () => {
    const nasa = {
      heroTitle: 'Misiones espaciales',
      heroSubtitle: 'Historia y objetivos',
      heroHeight: 150,
      aboutHeading: 'Misión principal',
      aboutText: 'Estudiar la órbita',
      statsBgImage: 'https://example.com/stats.jpg',
      features: [{ val: '24', title: 'Sondas', desc: 'En órbita' }],
    };
    const stored = { nasa };
    const snapshot = structuredClone(stored);
    const sections = readPresentationSections(stored);

    expect(sections).toEqual(readPresentationSections(stored));
    expect(sections[0]).toMatchObject({ height: 150, elements: [
      { type: 'text', content: nasa.heroTitle, x: 5, y: 28 },
      { type: 'text', content: nasa.heroSubtitle },
    ] });
    expect(sections[1].elements.map(element => element.content))
      .toEqual([nasa.aboutHeading, nasa.aboutText]);
    expect(sections[2]).toMatchObject({ bgImage: nasa.statsBgImage, elements: [
      { type: 'metric', val: '24', title: 'Sondas', desc: 'En órbita' },
    ] });
    const allIds = sections.flatMap(section => [section.id, ...section.elements.map(element => element.id)]);
    expect(new Set(allIds).size).toBe(allIds.length);
    expect(stored).toEqual(snapshot);
  });

  it('permite al editor iniciar un borrador sin proyectar contenido de ejemplo', () => {
    expect(readPresentationSections(null)).toBeNull();
    expect(readPresentationSections({ slides: [{ type: 'title', content: 'Diapositiva Inicial' }] }))
      .toBeNull();
    expect(convertNasaToSections()[0].elements[0].content).toBe('TÍTULO PRINCIPAL');
  });
});
