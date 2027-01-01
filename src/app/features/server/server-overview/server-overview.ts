import {Component, inject, Input} from '@angular/core';
import {WebSocketServerConnection} from "@core/connection/web-socket-server-connection";
import {MessageContent} from '@features/chat/message-content/message-content';
import {PreviewImage} from '@shared/ui/preview-image/preview-image';
import {LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '@shared/icons';
import {WebSocketService} from '@core/connection/web-socket-service';
import {StorageService} from '@core/storage/storage-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {AdminPanel} from '@features/admin/admin-panel/admin-panel';
import {UsersPanel} from '@features/users/users-panel/users-panel';

@Component({
  selector: 'app-server-overview',
  imports: [
    MessageContent,
    PreviewImage,
    LucideDynamicIcon
  ],
  templateUrl: './server-overview.html',
  styleUrl: './server-overview.css'
})
export class ServerOverview {
  protected webSocketService = inject(WebSocketService);
  protected interfaceService = inject(StorageService);
  protected contextMenuService = inject(ContextMenuService);
  protected readonly Icons = Icons;

  @Input() connection!: WebSocketServerConnection;


  protected closeConnection() {
    this.webSocketService.closeConnection(this.connection);
  }


  protected openAdminPanel() {
    this.contextMenuService.openPopup(AdminPanel, {
      connection: this.connection
    }, {
      fullHeight: true,
      closeButton: true
    })
  }

  protected openUserPanel() {
    this.contextMenuService.openPopup(UsersPanel, {
      connection: this.connection
    }, {
      fullHeight: true,
      closeButton: true
    })
  }
}
