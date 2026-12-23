/**
 * Record loading for the list screens. The collections are small, so each screen
 * loads everything and searches, filters and pages in the browser. (Server-side
 * text search would need full-text indexes, which this database does not have.)
 */
import { Query, type Models } from 'appwrite';
import { databases, DATABASE_ID } from './appwrite';

type Doc = Models.Document & Record<string, any>;

export async function listAll(collectionId: string): Promise<Doc[]> {
  const all: Doc[] = [];
  let cursor: string | undefined;
  do {
    const queries = [Query.orderDesc('$createdAt'), Query.limit(100)];
    if (cursor) queries.push(Query.cursorAfter(cursor));
    const { documents } = await databases.listDocuments(DATABASE_ID, collectionId, queries);
    all.push(...(documents as Doc[]));
    cursor = documents.length === 100 ? documents[documents.length - 1].$id : undefined;
  } while (cursor);
  return all;
}

export const removeDocument = (collectionId: string, documentId: string) => databases.deleteDocument(DATABASE_ID, collectionId, documentId);

export const updateDocument = (collectionId: string, documentId: string, data: Record<string, unknown>) => databases.updateDocument(DATABASE_ID, collectionId, documentId, data);

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return (value as T) ?? fallback;
  try {
    return (JSON.parse(value) as T) ?? fallback;
  } catch {
    return fallback;
  }
}

export const toTour = (doc: Doc): any => ({
  ...doc,
  highlights: doc.highlights ?? [],
  destinations: doc.destinations ?? [],
  included: doc.included ?? [],
  excluded: doc.excluded ?? [],
  availableDates: doc.availableDates ?? [],
  badge: parseJson(doc.badge, null),
  itinerary: parseJson(doc.itinerary, [])
});

export const toDestination = (doc: Doc): any => ({
  ...doc,
  highlights: doc.highlights ?? [],
  attractions: doc.attractions ?? [],
  travelTips: doc.travelTips ?? []
});

export const toBooking = (doc: Doc): any => {
  const form = parseJson<Record<string, any>>(doc.bookingForm, {});
  return {
    ...doc,
    id: doc.$id,
    reference: doc.reference || doc.$id,
    status: doc.status || 'pending',
    paymentStatus: doc.paymentStatus || 'pending',
    totalPrice: doc.totalPrice ?? 0,
    createdAt: doc.createdAt || doc.$createdAt,
    bookingForm: {
      destination: '',
      departureDate: '',
      returnDate: '',
      adults: 1,
      children: 0,
      tourType: '',
      ...form,
      contactInfo: { name: '', email: '', phone: '', country: '', ...(form.contactInfo ?? {}) }
    }
  };
};

export const toRecord = (doc: Doc): any => ({ ...doc, id: doc.$id, createdAt: doc.createdAt || doc.$createdAt });
