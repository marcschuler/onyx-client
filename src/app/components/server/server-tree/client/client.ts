import { Component, Input, inject } from '@angular/core';
import {Client as C, WebSocketServerConnection} from '../../../../services/websocket/WebSocketServerConnection';
import {StorageService} from '../../../../services/storage.service';
import {ContextMenuService} from '../../../../services/ui/context-menu-service';
import {ProfileImage} from '../../../client/profile-image/profile-image';
import {LucideDynamicIcon} from '@lucide/angular';
import {CryptoService} from '../../../../services/crypto-service';
import {Icons} from '../../../../icons';

@Component({
  selector: 'app-client',
  imports: [
    ProfileImage,
    LucideDynamicIcon
  ],
  templateUrl: './client.html',
  styleUrl: './client.css',
})
export class Client {
  protected interfaceService = inject(StorageService);
  protected cryptoService = inject(CryptoService);
  protected friendList = inject(StorageService).friends;
  protected readonly Icons = Icons;

  @Input() client!: C;
  @Input() connection!:WebSocketServerConnection;

  constructor(protected contextMenuService: ContextMenuService,) {
  }

  protected clientTitle(client: C) {
    return "🔑 " + this.cryptoService.keyIdPreview(client.id);
  }
}
