import {Component, inject, Input} from '@angular/core';
import {Client, WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {KeyVisualizer} from '../../ui/key-visualizer/key-visualizer';
import {Chip} from '../../ui/chip/chip';
import {ProfileImage} from '../profile-image/profile-image';
import {UserSimpleDTO} from '../../../../api/onyx-server';
import {LucideDynamicIcon} from '@lucide/angular';
import {CryptoService} from '../../../services/crypto-service';
import {Icons} from '../../../icons';

@Component({
  selector: 'app-client-about',
  imports: [
    KeyVisualizer,
    Chip,
    ProfileImage,
    LucideDynamicIcon
  ],
  templateUrl: './client-about.html',
  styleUrl: './client-about.css',
})
export class ClientAbout {
  protected cryptoService = inject(CryptoService);
  protected readonly Icons = Icons;

  @Input() user!: UserSimpleDTO;
  @Input() connection!: WebSocketServerConnection;

  /** the online client of this user, undefined if the user is offline */
  protected get client(): Client | undefined {
    return this.connection.client(this.user.id);
  }
}
