import {Component, inject, Input} from '@angular/core';
import {
  ServerDetails,
  ServerLoaderService
} from '@core/connection/server-loader-service';
import {FormsModule} from '@angular/forms';
import {NgClass} from '@angular/common';
import {WebSocketService} from '@core/connection/web-socket-service';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {Identity, IdentityService} from '@core/identity/identity-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {ServerEntry, ServerJoinDetails} from './server-entry/server-entry';
import {APP_VERSION} from '@core/util/app-util';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {Spinner} from '@shared/ui/spinner/spinner';

@Component({
  selector: 'app-welcome',
  imports: [
    FormsModule,
    NgClass,
    ServerEntry,
    Spinner,
  ],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css'
})
export class Welcome {
  protected serverLoaderService = inject(ServerLoaderService);
  protected identityService = inject(IdentityService);
  protected contextMenuService = inject(ContextMenuService);
  private webSocketService = inject(WebSocketService);
  protected toastService = inject(ToastService);

  /** the active connection. While it is set, only the icons of the servers are shown */
  @Input() connection: WebSocketServerConnection | undefined;

  protected identity: Identity | undefined;

  selectedServer: ServerDetails | undefined;
  customUrl = "";

  constructor() {
    this.identity = this.identityService.defaultIdentity();
  }

  connect(server: ServerJoinDetails) {
    if (this.connection?.serverConnections === server.detail) {
      this.connection.selectedChannel = undefined; // already connected: show the main page of the server
      return;
    }
    let password = server.detail.password;
    if (password == undefined && server.serverPassword) {
      this.contextMenuService.openSettingsMenu(undefined, 'server-connection-' + server.detail.id);
      this.toastService.create({
        title: "The server requires a password",
        type: ToastType.Warning
      })
      return;
    }
    console.log("joining server with password")

    this.selectedServer = server.detail;
    this.webSocketService.connect(server.detail, this.identity!, password)
      .then(_ => this.selectedServer = undefined)
      .catch(_ => this.selectedServer = undefined);
  }

  addAndConnectToCustomUrl() {
    const server = {
      id: crypto.randomUUID(),
      url: this.customUrl
    };
    this.serverLoaderService.connections.put(server)
    this.customUrl = "";

  }

  protected readonly APP_VERSION = APP_VERSION;
}
