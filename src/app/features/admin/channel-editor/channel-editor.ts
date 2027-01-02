import {Component, Input, OnInit, inject} from '@angular/core';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ChannelDTO} from '@api';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {FormsModule} from '@angular/forms';
import {Spinner} from '@shared/ui/spinner/spinner';
import {
  PermissionOverwritePanel
} from '../permission-overwrite-panel/permission-overwrite-panel';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-channel-editor',
  imports: [
    FormsModule,
    Spinner,
    PermissionOverwritePanel,
    SettingGroup,
    Setting,
  ],
  templateUrl: './channel-editor.html',
  styleUrl: './channel-editor.css',
})
export class ChannelEditor implements OnInit {
  private toastService = inject(ToastService);
  private contextMenuService = inject(ContextMenuService);


  @Input() connection!: WebSocketServerConnection;
  @Input() channelId!: string;

  channel: ChannelDTO | undefined;

  ngOnInit(): void {
    this.connection.rest.channelController.channel(this.channelId)
      .subscribe(channel => this.channel = channel);
  }


  protected save() {
    this.connection.rest.channelController.edit(this.channelId, this.channel!)
      .subscribe(channel => {
          this.channel = channel;
          this.toastService.create({
            title: "Channel edited",
            type: ToastType.Success
          })
        });
  }

  protected delete() {
    this.contextMenuService.openDialog({
      title: 'Delete this channel?',
      content: 'The channel "' + this.channel!.name + '" will be deleted.',
      buttons: [
        BUTTON_CANCEL,
        BUTTON_DELETE.asCallback(() => {
          this.connection.rest.channelController._delete(this.channelId)
            .subscribe(() => {
              this.toastService.create({
                title: "Channel deleted",
                type: ToastType.Success
              })
            });
        })
      ]
    });
  }

  protected voiceModes = Object.values(ChannelDTO.VoiceModeEnum) as ChannelDTO.VoiceModeEnum[];
  protected chatModes = Object.values(ChannelDTO.ChatModeEnum) as ChannelDTO.ChatModeEnum[];
}
