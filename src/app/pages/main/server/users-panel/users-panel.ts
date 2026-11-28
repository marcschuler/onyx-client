import { Component, Input, OnInit, inject } from '@angular/core';
import {WebSocketServerConnection} from '../../../../services/websocket/WebSocketServerConnection';
import {GroupDTO, UserExtendedDTO} from '../../../../../api/onyx-server';
import {SplitPanel} from '../../../../components/ui/split-panel/split-panel';
import {LucideUsers} from '@lucide/angular';
import {ToastService, ToastType} from '../../../../services/ui/toast-service';
import {SplitPanelBar} from '../../../../components/ui/split-panel/split-panel-bar/split-panel-bar';
import {SplitPanelButton} from '../../../../components/ui/split-panel/split-panel-button/split-panel-button';
import {SplitPanelSelector} from '../../../../directives/split-panel-selector';
import {UserEntry} from './user-entry/user-entry';
import {Popup} from '../../../../components/ui/popup/popup';
import {SingletonPopup} from '../../../../services/ui/singleton-popup';

@SingletonPopup()
@Component({
  selector: 'app-users-panel',
  imports: [
    SplitPanel,
    SplitPanelBar,
    SplitPanelButton,
    SplitPanelSelector,
    UserEntry
  ],
  templateUrl: './users-panel.html',
  styleUrl: './users-panel.css',
})
export class UsersPanel implements OnInit {
  private toastService = inject(ToastService);

  @Input() connection!: WebSocketServerConnection;

  users: UserExtendedDTO[] | undefined;


  groups: GroupDTO[] | undefined;

  ngOnInit(): void {
    this.connection.rest.userController.users()
      .subscribe(users => {
        this.users = users;
      });
    this.connection.rest.groupController.all().subscribe(groups => {
      this.groups = groups;
    })
  }


  protected changeGroupState(user: UserExtendedDTO, group: GroupDTO) {
    if (this.userHasGroup(user, group)) {
      this.deleteGroup(user, group);
    } else {
      this.addGroup(user, group);
    }
  }

  private deleteGroup(user: UserExtendedDTO, group: GroupDTO) {
    console.log("removing group from " + group.name + " from user")
    this.connection.rest.userController.groupsDelete(user.id, group.id)
      .subscribe(value => {
        user.groups = value;
        this.toastService.create({
          title: "Group removed",
          message: "'" + user.username + "' lost group '" + group.name + "'",
          type: ToastType.Info
        })
      });
  }

  private addGroup(user: UserExtendedDTO, group: GroupDTO) {
    console.log("adding group " + group.name + " from user")
    this.connection.rest.userController.groupsPut(user.id, group.id)
      .subscribe(value => {
        user.groups = value;
        this.toastService.create({
          title: "Group added",
          message: "'" + user.username + "' has group '" + group.name + "'",
          type: ToastType.Success
        })
      });
  }

  protected userHasGroup(user: UserExtendedDTO, group: GroupDTO) {
    return user.groups.some(g => g.id === group.id);
  }



  protected readonly LucideUsers = LucideUsers;
}
