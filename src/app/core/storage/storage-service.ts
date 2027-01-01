import {Injectable} from '@angular/core';
import {IDBPDatabase, openDB} from 'idb';
import type {ServerDetails} from '../connection/server-loader-service';
import type {Identity} from '../identity/identity-service';
import {DeviceTrackType, TrackType} from '../call/media-tracker';

const DB_NAME = 'onyx';
const DB_VERSION = 3; // bump when adding a store

interface PersistentStore {
  readonly name: string;

  createObjectStore(db: IDBPDatabase): void;

  load(db: IDBPDatabase): Promise<void>;
}

export class Store<T> implements PersistentStore {
  private static readonly KEY = 'state';
  private db!: IDBPDatabase;
  state: T;

  constructor(readonly name: string, private readonly defaultState: T) {
    this.state = defaultState;
  }

  createObjectStore(db: IDBPDatabase): void {
    db.createObjectStore(this.name);
  }

  async load(db: IDBPDatabase): Promise<void> {
    this.db = db;
    this.state = (await db.get(this.name, Store.KEY)) ?? this.defaultState;
  }

  async save(): Promise<void> {
    await this.db.put(this.name, this.state, Store.KEY);
  }
}

export class ListStore<T, K extends keyof T & string> implements PersistentStore {
  private db!: IDBPDatabase;
  state: T[] = [];

  constructor(readonly name: string, private readonly keyPath: K) {
  }

  createObjectStore(db: IDBPDatabase): void {
    db.createObjectStore(this.name, {keyPath: this.keyPath});
  }

  async load(db: IDBPDatabase): Promise<void> {
    this.db = db;
    this.state = await db.getAll(this.name);
  }

  /** Insert or update a single item. */
  async put(item: T): Promise<void> {
    await this.db.put(this.name, item);
    const index = this.state.findIndex(i => i[this.keyPath] === item[this.keyPath]);
    if (index === -1)
      this.state.push(item);
    else
      this.state[index] = item;
  }

  async remove(item: T): Promise<void> {
    await this.db.delete(this.name, item[this.keyPath] as IDBValidKey);
    const index = this.state.findIndex(i => i[this.keyPath] === item[this.keyPath]);
    if (index !== -1)
      this.state.splice(index, 1);
  }
}

@Injectable({
  providedIn: 'root'
})
export class StorageService {

  readonly interface = new Store<InterfaceSettings>('interfaceSettings', {
    channelSplitSize: {
      peerView: 70,
      messageView: 30
    },
    sidebarWidth: 200,
    compactMode: true,
    legacyChat: false,
    chat: {
      markdown:false
    }
  });

  readonly gameIntegration = new Store<GameIntegrationSettings>('gameIntegration', {
    steamId64: undefined
  });

  readonly media = new Store<MediaSettings>('media', {
    [TrackType.Microphone]: null,
    [TrackType.Camera]: null
  });

  readonly serverConnections = new ListStore<ServerDetails, 'id'>('serverConnections', 'id');

  readonly identities = new ListStore<Identity, 'id'>('identities', 'id');

  /** key ids of all friends, shared across servers */
  readonly friends = new Store<string[]>('friends', []);

  private readonly stores: PersistentStore[] = [this.interface, this.gameIntegration, this.media, this.serverConnections, this.identities, this.friends];

  async init(): Promise<void> {
    const db = await openDB(DB_NAME, DB_VERSION, {
      upgrade: db => {
        for (const store of this.stores)
          if (!db.objectStoreNames.contains(store.name))
            store.createObjectStore(db);
      }
    });
    await Promise.all(this.stores.map(store => store.load(db)));
  }

}


export interface InterfaceSettings {
  channelSplitSize: { peerView: number, messageView: number },
  sidebarWidth: number
  compactMode: boolean
  legacyChat: boolean;
  chat: ChatSettings;
}

export interface ChatSettings{
  markdown: boolean
}

/** the selected device ids, null for the default device */
export type MediaSettings = Record<DeviceTrackType, string | null>;

export interface GameIntegrationSettings {
  steamId64: number | undefined;
}
