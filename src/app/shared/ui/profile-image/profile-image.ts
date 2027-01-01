import {Component, Input} from '@angular/core';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {AsyncPipe} from '@angular/common';
import {IdenticonPipe} from '../../pipes/identicon-pipe';
import {PreviewImage} from '../preview-image/preview-image';
import {UserExtendedDTO, UserSimpleDTO} from '@api';

@Component({
  selector: 'app-profile-image',
  imports: [
    AsyncPipe,
    IdenticonPipe,
    PreviewImage
  ],
  templateUrl: './profile-image.html',
  styleUrl: './profile-image.css',
  host: {
    class: 'inline-block shrink-0 aspect-square overflow-hidden rounded-full',
    '[style.width.px]': 'sizePx',
    '[style.height.px]': 'sizePx',
  }
})
export class ProfileImage {

  @Input() user!: UserSimpleDTO | UserExtendedDTO;
  @Input() connection!: WebSocketServerConnection;
  @Input() size = 8;

  get sizePx(): number {
    return this.size * 4;
  }

}
