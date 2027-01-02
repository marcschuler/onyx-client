import {Component, inject, Input} from '@angular/core';
import {InvitePanel} from "@features/admin/invite-administration/invite-panel/invite-panel";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Setting} from "@shared/ui/setting/setting";
import {SettingGroup} from "@shared/ui/setting/setting-group/setting-group";
import {Spinner} from "@shared/ui/spinner/spinner";
import {GroupDTO, InviteControllerService, InviteDTO} from '@api';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {DatePipe} from '@angular/common';
import {LucideCalendarChevronsRight, LucideCalendarClock, LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '@shared/icons';

@Component({
  selector: 'app-invites-administration',
  imports: [
    InvitePanel,
    ReactiveFormsModule,
    Setting,
    SettingGroup,
    Spinner,
    FormsModule,
    DatePipe,
    LucideCalendarChevronsRight,
    LucideCalendarClock,
    LucideDynamicIcon
  ],
  templateUrl: './invites-administration.html',
  styleUrl: './invites-administration.css',
})
export class InvitesAdministration {

  @Input() connection!: WebSocketServerConnection;
  @Input() groups: GroupDTO[] | undefined;
  @Input() invites: InviteDTO[] | undefined;

  code = "";
  title = "";




  protected create() {
    this.connection.rest.inviteController.create(this.connection.server.info.id, {
      code: this.code,
      title: this.title,
      usages: 0
    }).subscribe((invite) => {
      this.code = "";
      this.title = "";
      this.invites!.push(invite);
    });
  }

  protected readonly Icons = Icons;
  protected readonly Math = Math;
}
