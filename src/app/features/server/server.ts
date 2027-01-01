import { Component, ElementRef, HostListener, Input, inject } from '@angular/core';
import {ServerTree} from './server-tree/server-tree';
import {UserPanel} from './user-panel/user-panel';
import {TalkView} from '@features/call/talk-view/talk-view';
import {ChannelView} from './channel-view/channel-view';
import {WebSocketService} from '@core/connection/web-socket-service';
import {LucidePanelLeftClose, LucidePanelLeftOpen} from '@lucide/angular';
import { NgStyle} from '@angular/common';
import {StorageService} from '@core/storage/storage-service';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ServerOverview} from './server-overview/server-overview';
import {AdminPanel} from '@features/admin/admin-panel/admin-panel';
import {UsersPanel} from '@features/users/users-panel/users-panel';
import {ContextMenuService} from '@shared/popup/context-menu-service';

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
