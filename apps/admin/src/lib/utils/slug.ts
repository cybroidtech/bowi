import { Query } from 'appwrite';
import { databases, DATABASE_ID } from '../appwrite';
import { slugify } from '../../routes/utils/helpers';

/** The public page address for a record: at most 40 characters and not already taken. */
export async function uniqueSlug(collectionId: string, name: string): Promise<string> {
  const base = slugify(name).slice(0, 40).replace(/-+$/, '') || 'item';
  const { total } = await databases.listDocuments(DATABASE_ID, collectionId, [Query.equal('id', base), Query.limit(1)]);
  return total === 0 ? base : `${base.slice(0, 35)}-${Math.random().toString(36).slice(2, 6)}`;
}
