import {Component, inject, Input, OnInit} from '@angular/core';
import {ContextMenu} from '../../ui/context/context-menu/context-menu';
import {ContextMenuButton} from '../../ui/context/context-menu-button/context-menu-button';
import {Client, WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {LucideCircle, LucideDynamicIcon, LucideUserMinus, LucideUserPlus} from '@lucide/angular';
import {Icons} from '../../../icons';
import {ToastService, ToastType} from '../../../services/ui/toast-service';
import {ProfileImage} from '../profile-image/profile-image';
import {CryptoService} from '../../../services/crypto-service';
import {ContextMenuService, POPUP_CONTEXT} from '../../../services/ui/context-menu-service';
import {BanDialog} from '../ban-dialog/ban-dialog';
import {ChannelDTO, ClientChannelJoinRequest, GroupDTO, UserSimpleDTO} from '../../../../api/onyx-server';
import {WebSocketService} from '../../../services/websocket/web-socket-service';
import {StorageService} from '../../../services/storage.service';

@Component({
  selector: 'app-client-context-menu',
  imports: [
    ContextMenu,
    ContextMenuButton,
    ProfileImage,
    LucideDynamicIcon,
    LucideCircle,
  ],
  templateUrl: './client-context-menu.html',
  styleUrl: './client-context-menu.css',
})
export class ClientContextMenu implements OnInit {
  @Input() user!: UserSimpleDTO;
  @Input() connection!: WebSocketServerConnection;

  private toastService = inject(ToastService);
  private webSocketService = inject(WebSocketService);
  private popup = inject(POPUP_CONTEXT);
  private contextMenuService = inject(ContextMenuService);
  private friends = inject(StorageService).friends;
  protected cryptoService = inject(CryptoService);

  groups: GroupDTO[] | undefined;

  ngOnInit(): void {
    this.connection.rest.groupController.all().subscribe(groups => this.groups = groups);
  }

  /** the online client of this user, undefined if the user is offline */
  protected get client(): Client | undefined {
    return this.connection.client(this.user.id);
  }

  protected get isSelf() {
    return this.user.id === this.connection.identity.id;
  }

  protected get isFriend() {
    return this.friends.state.includes(this.user.id);
  }

  protected addFriend() {
    this.friends.state.push(this.user.id);
    this.friends.save();
  }

  protected removeFriend() {
    this.friends.state = this.friends.state.filter(id => id !== this.user.id);
    this.friends.save();
  }

  protected get labelGroups() {
    return this.user.groups.filter(g => g.labeled);
  }

  protected get clientChannel(): ChannelDTO | undefined {
    const channelId = this.client?.channel;
    return channelId ? this.connection.channel(channelId) : undefined;
  }

  protected canJoin(channel: ChannelDTO) {
    return channel.voiceMode !== ChannelDTO.VoiceModeEnum.None;
  }

  protected joinChannel(channel: ChannelDTO) {
    this.webSocketService.send(this.connection, {
      channelId: channel.id,
      type: ClientChannelJoinRequest.TypeEnum.ClientChannelJoinRequest
    } as ClientChannelJoinRequest);
    this.popup.close();
  }

  protected kickClientFromChannel() {
    this.connection.rest.userController.kickFromChannel(this.user.id, {})
      .subscribe(() => {
        this.toastService.create({
          type: ToastType.Success,
          title: "Client '" + this.user.username + "' kicked"
        });
      });
  }

  protected kickClientFromServer() {
    this.connection.rest.userController.kickFromServer(this.user.id, {})
      .subscribe(() => {
        this.toastService.create({
          type: ToastType.Success,
          title: "Client '" + this.user.username + "' kicked"
        });
      });
  }

  protected openBanDialog() {
    this.popup.close();
    this.contextMenuService.openPopup(BanDialog, {
      user: this.user,
      connection: this.connection,
    }, {
      closeButton: true,
      fullHeight: false,
    });
  }

  protected hasGroup(group: GroupDTO) {
    return this.user.groups.some(g => g.id === group.id);
  }

  /** gives the group to the user or removes it, depending on whether the user has it */
  protected toggleGroup(group: GroupDTO) {
    const request = this.hasGroup(group)
      ? this.connection.rest.userController.groupsDelete(this.user.id, group.id)
      : this.connection.rest.userController.groupsPut(this.user.id, group.id);
    request.subscribe(groups => this.user.groups = groups);
  }

  protected readonly Icons = Icons;
  protected readonly LucideUserMinus = LucideUserMinus;
  protected readonly LucideUserPlus = LucideUserPlus;
}
