export const saveSchema = 1;
export const prefix = `cat-lam:${saveSchema}:`;

export function compatible(saved) {
  if (saved?.saveSchema !== undefined) return saved.saveSchema === saveSchema;
  return typeof saved?.version === 'string' && saved.version.startsWith(prefix);
}

export function sameRevision(saved, id, revision) {
  const previous = saved?.revisions?.[id] === undefined ? 1 : saved.revisions[id];
  return previous === revision;
}
