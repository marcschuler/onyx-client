import {Component, inject, Input} from '@angular/core';
import {ContextMenu} from "@shared/popup/context-menu/context-menu";
import {ContextMenuButton} from "@shared/popup/context-menu-button/context-menu-button";
import {ChannelDTO} from '@api';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {LucideDynamicIcon} from '@lucide/angular';
import {ContextMenuService, POPUP_CONTEXT} from '@shared/popup/context-menu-service';
import {ChannelEditor} from '@features/admin/channel-editor/channel-editor';
import {Icons} from '@shared/icons';

@Component({
  selector: 'app-channel-context-menu',
  imports: [
    ContextMenu,
    ContextMenuButton,
    LucideDynamicIcon
  ],
  templateUrl: './channel-context-menu.html',
  styleUrl: './channel-context-menu.css',
})
export class ChannelContextMenu {

  @Input() channel!: ChannelDTO;
  @Input() connection!: WebSocketServerConnection;

  private contextMenuService = inject(ContextMenuService);
  protected popupContext = inject(POPUP_CONTEXT);

  protected readonly Icons = Icons;

  protected edit() {
    this.popupContext.close()
    this.contextMenuService.openPopup(ChannelEditor, {
      connection: this.connection,
      channelId: this.channel.id
    })
  }
}
