import { Component, Input, inject } from '@angular/core';
import {Client as C, WebSocketServerConnection} from '../../../../services/websocket/WebSocketServerConnection';
import {StorageService} from '../../../../services/storage.service';
import {ContextMenuService} from '../../../../services/ui/context-menu-service';
import {ProfileImage} from '../../../client/profile-image/profile-image';
import {LucideGamepadDirectional} from '@lucide/angular';

@Component({
  selector: 'app-user-entry',
  imports: [
    ProfileImage,
    LucideGamepadDirectional
  ],
  templateUrl: './client.html',
  styleUrl: './client.css',
})
export class Client {
  protected interfaceService = inject(StorageService);


  @Input() client!: C;
  @Input() connection!:WebSocketServerConnection;

  constructor(protected contextMenuService: ContextMenuService,) {
  }

}
