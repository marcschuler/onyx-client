import { Component, inject } from '@angular/core';
import {Welcome} from '@features/server-list/welcome';
import {WebSocketService} from '@core/connection/web-socket-service';
import {Server} from '@features/server/server';
import {Settings} from '@features/settings/settings';

@Component({
  selector: 'app-main',
  imports: [
    Welcome,
    Server,
  ],
  templateUrl: './main.html',
  styleUrl: './main.css'
})
export class Main {
  protected webSocketService = inject(WebSocketService);

}
