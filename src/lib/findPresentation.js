const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function findPresentation(client, identifier) {
  const isId = UUID_PATTERN.test(identifier);
  const { data, error } = await client
    .from('presentations')
    .select('*')
    .eq(isId ? 'id' : 'slug', identifier)
    .single();

  const canonicalSlug = !error && isId && data?.slug && data.slug !== identifier
    ? data.slug
    : null;

  return { data, error, canonicalSlug };
}
