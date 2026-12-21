import {
  AfterViewInit,
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  inject
} from '@angular/core';

import {
  MessageHandler,
  WebSocketService
} from '../../../../services/websocket/web-socket-service';
import {FormsModule} from '@angular/forms';
import {ChatView} from '../../../../components/server/chat-view/chat-view';
import {ServerObjectId, WebSocketServerConnection} from '../../../../services/websocket/WebSocketServerConnection';
import {ChannelDTO} from '../../../../../api/onyx-server/model/channelDTO';
import {LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '../../../../icons';
import {ChannelChangeEvent} from '../../../../../api/onyx-server';

@Component({
  selector: 'app-channel-view',
  imports: [
    FormsModule,
    ChatView,
    LucideDynamicIcon,
  ],
  templateUrl: './channel-view.html',
  styleUrl: './channel-view.css'
})
export class ChannelView implements AfterViewInit, OnChanges, OnDestroy {
  protected webSocketService = inject(WebSocketService);
  protected readonly Icons = Icons;

  @Input() connection!: WebSocketServerConnection;
  @Input() channelId!: ServerObjectId;
  @Input() titleOffsetLeft!: boolean;

  channel!: ChannelDTO;

  ngAfterViewInit(): void {
    this.webSocketService.addHandler(ChannelChangeEvent.TypeEnum.ChannelChangeEvent, this.onChannelChange);
  }

  ngOnChanges(changes: SimpleChanges) {
    this.channel = this.connection.channel(this.channelId)!;
  }

  onChannelChange: MessageHandler<ChannelChangeEvent> = (event) => {
    if (event.channel.id == this.channelId) {
      console.log("channel-view: active channel did change")
      this.channel = event.channel;
    }
  }

  ngOnDestroy(): void {
    this.webSocketService.removeHandler(this.onChannelChange);
  }
}
