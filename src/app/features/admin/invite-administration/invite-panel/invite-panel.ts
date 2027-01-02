import {Component, inject, Input, OnInit} from '@angular/core';
import {FormsModule} from "@angular/forms";
import {LucideCalendarChevronsRight, LucideCalendarClock, LucideDynamicIcon, LucideEye} from "@lucide/angular";
import {Icons} from '@shared/icons';
import {GroupDTO, InviteDTO} from '@api';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {removeItemFromList} from '@core/util/list-util';
import {DatePipe} from '@angular/common';
import {MultiSelect} from '@shared/ui/multi-select/multi-select';
import {SelectItem} from '@shared/ui/multi-select/select-item/select-item';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-invite-panel',
  imports: [
    FormsModule,
    LucideDynamicIcon,
    LucideEye,
    LucideCalendarChevronsRight,
    DatePipe,
    LucideCalendarClock,
    MultiSelect,
    SelectItem,
    SettingGroup,
    Setting
  ],
  templateUrl: './invite-panel.html',
  styleUrl: './invite-panel.css',
})
export class InvitePanel implements OnInit {

  private toastService = inject(ToastService);
  private contextMenuService = inject(ContextMenuService);

  @Input() invite!: InviteDTO;
  @Input() invites!: InviteDTO[];

  @Input() connection!: WebSocketServerConnection;
  @Input() groups: GroupDTO[] | undefined;

  protected open: boolean = false;
  protected showCode: boolean = false;
  /** ids, as the select compares its values by reference */
  protected groupIds: string[] = [];

  ngOnInit(): void {
    this.groupIds = (this.invite.groups ?? []).map(group => group.id);
  }

  protected setGroups(groupIds: string[]) {
    this.groupIds = groupIds;
    this.invite.groups = this.groups!
      .filter(group => groupIds.includes(group.id))
      .map(group => ({id: group.id, name: group.name}));
  }

  protected save() {
    this.connection.rest.inviteController.edit(
      this.connection.server.info.id,
      this.invite.code,
      this.invite
    ).subscribe(() => {
    });
  }

  protected delete() {
    this.contextMenuService.openDialog({
      title: 'Delete this invite?',
      content: 'The invite "' + this.invite.title + '" will be deleted.',
      buttons: [
        BUTTON_CANCEL,
        BUTTON_DELETE.asCallback(() => {
          this.connection.rest.inviteController._delete(
            this.connection.server.info.id,
            this.invite.code,
          ).subscribe(() => {
            this.toastService.create({
              title: 'Invite deleted',
              type: ToastType.Success
            })
            removeItemFromList(this.invites, this.invite);
          });
        })
      ]
    });
  }


  protected readonly Icons = Icons;
  protected readonly Math = Math;
}
