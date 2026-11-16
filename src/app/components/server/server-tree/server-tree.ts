import { Component, Input, inject } from '@angular/core';
import {WebSocketService} from '../../../services/websocket/web-socket-service';
import { WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {StorageService} from '../../../services/storage.service';
import {Client} from './client/client';
import {Channel} from './channel/channel';

@Component({
  selector: 'app-server-tree',
  imports: [
    Client,
    Channel,
  ],
  templateUrl: './server-tree.html',
  styleUrl: './server-tree.css'
})
export class ServerTree {
  protected webSocketService = inject(WebSocketService);
  protected interfaceService = inject(StorageService);


  @Input() connection!: WebSocketServerConnection;
}
