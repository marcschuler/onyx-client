import {inject, Pipe, PipeTransform} from '@angular/core';
import {CryptoService} from '@core/identity/crypto-service';
import {KeyId} from '@core/connection/web-socket-server-connection';

@Pipe({
  name: 'keyID'
})
export class KeyIDPipe implements PipeTransform {

  private cryptoService =inject(CryptoService);

  transform(value: CryptoKeyPair,): Promise<KeyId> {
    return this.cryptoService.generateKeyId(value.publicKey);
  }

}
