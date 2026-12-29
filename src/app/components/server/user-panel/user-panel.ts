import {Component, Input, inject} from '@angular/core';
import {
  LucideDynamicIcon,
  LucideEllipsis,
  LucideMic,
  LucideMicOff,
  LucideScreenShare,
  LucideScreenShareOff, LucideSettings,
  LucideVideo,
  LucideVideoOff
} from '@lucide/angular';
import {NgClass} from '@angular/common';
import {WebSocketService} from '../../../services/websocket/web-socket-service';
import {ConnectionState, WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {DeviceTrackType, TrackType} from '../../../services/peer/MediaTracker';
import {ContextMenuService} from '../../../services/ui/context-menu-service';
import {MediaService} from '../../../services/peer/media-service';
import {ProfileImage} from '../../client/profile-image/profile-image';
import {DeviceMenu} from '../device-menu/device-menu';
import {Icons} from '../../../icons';

@Component({
  selector: 'app-user-panel',
  imports: [
    LucideDynamicIcon,
    LucideEllipsis,
    NgClass,
    ProfileImage,
    LucideSettings,
  ],
  templateUrl: './user-panel.html',
  styleUrl: './user-panel.css'
})
export class UserPanel {
  protected webSocketService = inject(WebSocketService);
  protected mediaService = inject(MediaService);


  @Input() connection!: WebSocketServerConnection;

  constructor(protected contextMenuService: ContextMenuService) {
  }

  protected async openDeviceMenu(type: DeviceTrackType, event: MouseEvent) {
    const kind = type === TrackType.Microphone ? 'audioinput' : 'videoinput';
    // loaded before opening, so the menu is placed with its full height
    const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === kind);
    this.contextMenuService.openContextMenu(DeviceMenu, event, {type, devices});
  }

  protected readonly ConnectionState = ConnectionState;
  protected readonly TrackType = TrackType;
  protected readonly Icons = Icons;

  protected readonly LucideMic = LucideMic;
  protected readonly LucideMicOff = LucideMicOff;
  protected readonly LucideVideo = LucideVideo;
  protected readonly LucideVideoOff = LucideVideoOff;
  protected readonly LucideScreenShare = LucideScreenShare;
  protected readonly LucideScreenShareOff = LucideScreenShareOff;
}
