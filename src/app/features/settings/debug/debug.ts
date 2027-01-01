import { Component, inject } from '@angular/core';
import {WebSocketService} from '@core/connection/web-socket-service';
import {JsonPipe} from '@angular/common';
import {IdentityService} from '@core/identity/identity-service';
import {PeerConnectionService} from '@core/call/peer-connection-service';
import {APP_VERSION, isElectron} from '@core/util/app-util';

@Component({
  selector: 'app-debug',
  imports: [
    JsonPipe
  ],
  templateUrl: './debug.html',
  styleUrl: './debug.css'
})
export class Debug {
  protected webSocketService = inject(WebSocketService);
  protected peerConnectionService = inject(PeerConnectionService);
  protected identityService = inject(IdentityService);


  protected readonly APP_VERSION = APP_VERSION;
  protected readonly isElectron = isElectron;
}
