import {Injectable, inject} from '@angular/core';
import {Router} from '@angular/router';
import {CryptoService} from './crypto-service';
import {StorageService} from '../storage/storage-service';
import {KeyId} from '../connection/web-socket-server-connection';
import {CryptoKey, generateKeyPair, GenerateKeyPairResult} from 'jose';

@Injectable({
  providedIn: 'root'
})
export class IdentityService {
  private router = inject(Router);
  private cryptoService = inject(CryptoService);
  private store = inject(StorageService).identities;

  get identities(): Identity[] {
    return this.store.state;
  }

  constructor() {
    console.log("Loaded " + this.identities.length + " identities");
    if (this.identities.length == 0) {
      console.log("No identity found - requesting user to create one");
      this.router.navigate(['/welcome'])
    }
  }

  async create(username: string, keyPair: GenerateKeyPairResult | undefined = undefined): Promise<Identity> {
    if (!keyPair)
      keyPair = await this.generateKey();
    const identity: Identity = {
      id: await this.cryptoService.generateKeyId(keyPair.publicKey),
      username: username,
      keyPair: keyPair,
      created: new Date()
    }
    await this.store.put(identity);
    return identity;
  }

  public async generateKey() {
    return await generateKeyPair('EdDSA', {
      crv: 'Ed25519',
      extractable: true
    });
  }

  defaultIdentity(): Identity | undefined {
    const identity = this.identities[0]; //TODO Could be reworked in the future - maybe last used identity?
    if (identity == undefined)
      console.warn("No default identity found - but requested");
    return identity;
  }

  /**
   * Changes the username of an identity and saves it.
   * Servers get the new name on the next connect (it's sent while authenticating).
   */
  async rename(identity: Identity, username: string) {
    if (!this.identities.includes(identity))
      throw new Error("Identity is not in known list");
    identity.username = username;
    await this.store.put(identity);
  }

  async delete(identity: Identity) {
    if (!this.identities.includes(identity))
      throw new Error("Identity is not in known list");
    await this.store.remove(identity);
  }
}


export interface Identity {
  id: KeyId;
  username: string;
  keyPair: { privateKey: CryptoKey, publicKey: CryptoKey };
  created: Date;
}
