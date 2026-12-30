import { Component, ElementRef, HostListener, Input, inject } from '@angular/core';
import {ServerTree} from '../../../components/server/server-tree/server-tree';
import {UserPanel} from '../../../components/server/user-panel/user-panel';
import {TalkView} from '../../../components/server/talk-view/talk-view';
import {ChannelView} from './channel-view/channel-view';
import {WebSocketService} from '../../../services/websocket/web-socket-service';
import {LucidePanelLeftClose, LucidePanelLeftOpen} from '@lucide/angular';
import { NgStyle} from '@angular/common';
import {StorageService} from '../../../services/storage.service';
import {WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {ServerOverview} from './server-overview/server-overview';
import {AdminPanel} from './admin-panel/admin-panel';
import {UsersPanel} from './users-panel/users-panel';
import {ContextMenuService} from '../../../services/ui/context-menu-service';

@Component({
  selector: 'app-server',
  imports: [
    ServerTree,
    UserPanel,
    TalkView,
    ChannelView,
    LucidePanelLeftClose,
    LucidePanelLeftOpen,
    NgStyle,
    ServerOverview,
  ],
  templateUrl: './server.html',
  styleUrl: './server.css'
})
export class Server {
  protected webSocketService = inject(WebSocketService);
  protected interfaceService = inject(StorageService);
  protected contextMenuService = inject(ContextMenuService);
  private element = inject<ElementRef<HTMLElement>>(ElementRef);


  @Input() connection!: WebSocketServerConnection;

  private resizing = false;
  private minWidth = 160;
  private maxWidth = 500;
  protected minimized = false;


  startResizing($event: MouseEvent) {
    if (this.minimized)
      return;
    this.resizing = true;
    $event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.resizing) return;
    const newWidth = event.clientX - this.element.nativeElement.getBoundingClientRect().left; // the server list is left of us
    if (newWidth >= this.minWidth && newWidth <= this.maxWidth) {
      this.interfaceService.interface.state.sidebarWidth = newWidth;
    }
  }

  @HostListener('document:mouseup')
  stopResizing() {
    if (this.resizing) {
      this.resizing = false;
      this.interfaceService.interface.save();
    }
  }


}
