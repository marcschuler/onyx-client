import { Component, Input, inject } from '@angular/core';
import {WebSocketService} from '@core/connection/web-socket-service';
import { WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {StorageService} from '@core/storage/storage-service';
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
