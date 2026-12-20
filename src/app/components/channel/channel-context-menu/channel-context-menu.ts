import {Component, inject, Input} from '@angular/core';
import {ContextMenu} from "../../ui/context/context-menu/context-menu";
import {ContextMenuButton} from "../../ui/context/context-menu-button/context-menu-button";
import {ChannelDTO} from '../../../../api/onyx-server';
import {WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {LucideDynamicIcon} from '@lucide/angular';
import {ContextMenuService, POPUP_CONTEXT} from '../../../services/ui/context-menu-service';
import {ChannelEditor} from '../channel-editor/channel-editor';
import {Icons} from '../../../icons';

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
