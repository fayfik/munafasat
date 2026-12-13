// Deletions are undoable: removing an entry shows a toast with Undo instead of asking first.
const subs = new Set();
export const onUndoToast = (fn) => { subs.add(fn); return () => subs.delete(fn); };
/** Announce a deletion; `restore` puts it back. */
export const deleted = (text, restore) => subs.forEach((fn) => fn({ text, restore, at: Date.now() }));
