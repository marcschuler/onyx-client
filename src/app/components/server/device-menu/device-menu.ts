import {Component, inject, Input} from '@angular/core';
import {ContextMenu} from '../../ui/context/context-menu/context-menu';
import {ContextMenuButton} from '../../ui/context/context-menu-button/context-menu-button';
import {DeviceTrackType} from '../../../services/peer/MediaTracker';
import {MediaService} from '../../../services/peer/media-service';
import {StorageService} from '../../../services/storage.service';
import {POPUP_CONTEXT} from '../../../services/ui/context-menu-service';
import {Icons} from '../../../icons';

/**
 * Lists the microphones or cameras the user can choose from
 */
@Component({
  selector: 'app-device-menu',
  imports: [
    ContextMenu,
    ContextMenuButton,
  ],
  templateUrl: './device-menu.html',
})
export class DeviceMenu {
  @Input() type!: DeviceTrackType;
  @Input() devices!: MediaDeviceInfo[];

  private mediaService = inject(MediaService);
  private selectedDevices = inject(StorageService).media;
  private popup = inject(POPUP_CONTEXT);

  /** the selected device, null if it is the default or not connected right now */
  protected get selected(): string | null {
    const id = this.selectedDevices.state[this.type];
    return this.devices.some(d => d.deviceId === id) ? id : null;
  }

  // 'default' and 'communications' (Windows) are aliases of other devices in the list
  protected get selectable() {
    return this.devices.filter(d => d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications');
  }

  /** browsers hide the devices until the user has allowed access once */
  protected get hidden() {
    return this.devices.some(d => !d.deviceId);
  }

  protected select(deviceId: string | null) {
    this.mediaService.selectDevice(this.type, deviceId);
    this.popup.close();
  }

  protected readonly Icons = Icons;
}
