import { Component, Input, OnInit } from '@angular/core';
import {SplitPanel} from '@shared/ui/split-panel/split-panel';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {FormsModule} from '@angular/forms';
import {ToastService} from '@core/notification/toast-service';
import ServerAdministrationPanel from '../server-administration-panel/server-administration-panel';
import {ChannelAdministrationPanel} from '../channel-administration-panel/channel-administration-panel';
import {LucideLock, LucideServerCog, LucideUserShield} from '@lucide/angular';
import {Icons} from '@shared/icons';
import {GroupAdministrationPanel} from '../group-administration-panel/group-administration-panel';
import {SplitPanelBar} from '@shared/ui/split-panel/split-panel-bar/split-panel-bar';
import {SplitPanelButton} from '@shared/ui/split-panel/split-panel-button/split-panel-button';
import {SplitPanelSelector} from '@shared/ui/split-panel/split-panel-selector';
import {GroupDTO, InviteDTO, PermissionOverwriteDTO} from '@api';
import {ChannelEditor} from '../channel-editor/channel-editor';
import {SectionEditor} from '../section-editor/section-editor';
import {GroupsAdministrationPanel} from '../groups-administration-panel/groups-administration-panel';
import {InviteAdministration} from '../invite-administration/invite-administration';
import {SecurityPanel} from '../security-panel/security-panel';
import {PermissionDTO} from '@api/model/permissionDTO';
import {PermissionOverwritePanel} from '../permission-overwrite-panel/permission-overwrite-panel';
import {SingletonPopup} from '@shared/popup/singleton-popup';
import {SplitPanelHeader} from '@shared/ui/split-panel/split-panel-header/split-panel-header';
import {InvitesAdministration} from '@features/admin/invites-administration/invites-administration';

@SingletonPopup()
@Component({
  selector: 'app-admin-panel',
  imports: [SplitPanel, FormsModule, ServerAdministrationPanel, ChannelAdministrationPanel, GroupAdministrationPanel, SplitPanelBar, SplitPanelButton, SplitPanelSelector, ChannelEditor, SectionEditor, GroupsAdministrationPanel, InviteAdministration, SecurityPanel, PermissionOverwritePanel, SplitPanelHeader, InvitesAdministration],
  templateUrl: './admin-panel.html',
  standalone: true,
  styleUrl: './admin-panel.css'
})
export class AdminPanel implements OnInit {

  @Input() connection!: WebSocketServerConnection;

  groups: GroupDTO[] | undefined;
  invites: InviteDTO[] | undefined;



  ngOnInit(): void {
   this.updateGroups();
   this.updateInvites();
  }

  protected updateGroups() {
    this.connection.rest.groupController.all()
      .subscribe(value => {
        this.groups = value;
      });
  }

  protected updateInvites(){
    this.connection.rest.inviteController.all(this.connection.server.info.id).subscribe(invites => {
      this.invites = invites;
    });
  }


  protected readonly Icons = Icons;
  protected readonly LucideServerCog = LucideServerCog;
  protected readonly LucideLock = LucideLock;
  protected readonly LucideUserShield = LucideUserShield;
}
