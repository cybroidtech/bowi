import { listAll, removeDocument } from './data';

/** Loading, error and delete state shared by the list screens. */
export function useRecords<T extends { $id: string }>(collectionId: string, map: (doc: any) => T) {
  const state = $state({ items: [] as T[], loading: true, error: '' });

  async function load() {
    state.error = '';
    try {
      state.items = (await listAll(collectionId)).map(map);
    } catch (error) {
      state.error = error instanceof Error ? error.message : 'Failed to load';
    } finally {
      state.loading = false;
    }
  }

  async function remove(ids: string[]) {
    const results = await Promise.allSettled(ids.map((id) => removeDocument(collectionId, id)));
    await load();
    const failed = results.filter((result) => result.status === 'rejected').length;
    if (failed) state.error = `${failed} of ${ids.length} could not be deleted.`;
  }

  return { state, load, remove };
}
