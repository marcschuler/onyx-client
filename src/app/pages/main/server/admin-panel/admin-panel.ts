import { Component, Input, OnInit } from '@angular/core';
import {SplitPanel} from '../../../../components/ui/split-panel/split-panel';
import {WebSocketServerConnection} from '../../../../services/websocket/WebSocketServerConnection';
import {FormsModule} from '@angular/forms';
import {ToastService} from '../../../../services/ui/toast-service';
import ServerAdministrationPanel from './server-administration-panel/server-administration-panel';
import {ChannelAdministrationPanel} from './channel-administration-panel/channel-administration-panel';
import {
  LucideHexagon,
  LucideIdCardLanyard,
  LucideLock,
  LucideLockKeyhole,
  LucideServerCog,
  LucideTicketSlash, LucideUngroup, LucideUserShield
} from '@lucide/angular';
import {GroupAdministrationPanel} from './group-administration-panel/group-administration-panel';
import {SplitPanelBar} from '../../../../components/ui/split-panel/split-panel-bar/split-panel-bar';
import {SplitPanelButton} from '../../../../components/ui/split-panel/split-panel-button/split-panel-button';
import {SplitPanelSelector} from '../../../../directives/split-panel-selector';
import {GroupDTO, PermissionOverwriteDTO} from '../../../../../api/onyx-server';
import {ChannelEditor} from '../../../../components/channel/channel-editor/channel-editor';
import {SectionEditor} from '../../../../components/section/section-editor/section-editor';
import {GroupsAdministrationPanel} from './groups-administration-panel/groups-administration-panel';
import {InviteAdministration} from './invite-administration/invite-administration';
import {SecurityPanel} from './security-panel/security-panel';
import {PermissionDTO} from '../../../../../api/onyx-server/model/permissionDTO';
import {PermissionOverwritePanel} from './permission-overwrite-panel/permission-overwrite-panel';
import {SingletonPopup} from '../../../../services/ui/singleton-popup';

@SingletonPopup()
@Component({
  selector: 'app-admin-panel',
  imports: [SplitPanel, FormsModule, ServerAdministrationPanel, ChannelAdministrationPanel, GroupAdministrationPanel, SplitPanelBar, SplitPanelButton, SplitPanelSelector, ChannelEditor, SectionEditor, GroupsAdministrationPanel, InviteAdministration, SecurityPanel, PermissionOverwritePanel],
  templateUrl: './admin-panel.html',
  standalone: true,
  styleUrl: './admin-panel.css'
})
export class AdminPanel implements OnInit {

  @Input() connection!: WebSocketServerConnection;

  groups: GroupDTO[] | undefined;



  ngOnInit(): void {
   this.updateGroups();
  }

  protected updateGroups() {
    this.connection.rest.groupController.all()
      .subscribe(value => {
        this.groups = value;
      });
  }


  protected readonly LucideServerCog = LucideServerCog;
  protected readonly LucideHexagon = LucideHexagon;
  protected readonly LucideIdCardLanyard = LucideIdCardLanyard;
  protected readonly LucideTicketSlash = LucideTicketSlash;
  protected readonly LucideLock = LucideLock;
  protected readonly LucideLockKeyhole = LucideLockKeyhole;
  protected readonly LucideUserShield = LucideUserShield;
  protected readonly LucideUngroup = LucideUngroup;
}
