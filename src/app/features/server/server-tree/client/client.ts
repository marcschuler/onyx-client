import { Component, Input, inject } from '@angular/core';
import {Client as C, WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {StorageService} from '@core/storage/storage-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {ProfileImage} from '@shared/ui/profile-image/profile-image';
import {LucideDynamicIcon} from '@lucide/angular';
import {CryptoService} from '@core/identity/crypto-service';
import {Icons} from '@shared/icons';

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
