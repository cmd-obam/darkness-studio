import type { GalleryImageRecord } from '../types/gallery.ts'
import type { GalleryRepository } from './galleryRepository.ts'

const DB_NAME = 'darkness-studio'
const DB_VERSION = 1
const STORE_NAME = 'gallery-images'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'))
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB open failed'))
  })
}

async function withDatabase<T>(
  run: (database: IDBDatabase) => Promise<T>,
): Promise<T> {
  const database = await openDatabase()
  try {
    return await run(database)
  } finally {
    database.close()
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () =>
      reject(request.error ?? new Error('IndexedDB request failed'))
  })
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction failed'))
    transaction.onabort = () =>
      reject(transaction.error ?? new Error('IndexedDB transaction aborted'))
  })
}

export function createIndexedDbGalleryRepository(): GalleryRepository {
  return {
    list() {
      return withDatabase(async (database) => {
        const transaction = database.transaction(STORE_NAME, 'readonly')
        const done = transactionDone(transaction)
        const records = await requestResult(
          transaction.objectStore(STORE_NAME).getAll() as IDBRequest<
            GalleryImageRecord[]
          >,
        )
        await done
        return records
      })
    },
    save(record) {
      return withDatabase(async (database) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite')
        const done = transactionDone(transaction)
        transaction.objectStore(STORE_NAME).put(record)
        await done
      })
    },
    remove(id) {
      return withDatabase(async (database) => {
        const transaction = database.transaction(STORE_NAME, 'readwrite')
        const done = transactionDone(transaction)
        transaction.objectStore(STORE_NAME).delete(id)
        await done
      })
    },
  }
}
