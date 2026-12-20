import { Component, Input, OnInit, inject } from '@angular/core';
import {WebSocketServerConnection} from '../../../../services/websocket/WebSocketServerConnection';
import {GroupDTO, UserExtendedDTO} from '../../../../../api/onyx-server';
import {ToastService, ToastType} from '../../../../services/ui/toast-service';
import {FormsModule} from '@angular/forms';
import {finalize, forkJoin} from 'rxjs';
import {MultiSelect} from '../../../../components/ui/multi-select/multi-select';
import {SelectItem} from '../../../../components/ui/multi-select/select-item/select-item';
import {Spinner} from '../../../../components/ui/spinner/spinner';
import {UserEntry} from './user-entry/user-entry';
import {Popup} from '../../../../components/ui/popup/popup';
import {SingletonPopup} from '../../../../services/ui/singleton-popup';

@SingletonPopup()
@Component({
  selector: 'app-users-panel',
  imports: [
    FormsModule,
    MultiSelect,
    SelectItem,
    Spinner,
    UserEntry
  ],
  templateUrl: './users-panel.html',
  styleUrl: './users-panel.css',
})
export class UsersPanel implements OnInit {
  private toastService = inject(ToastService);

  @Input() connection!: WebSocketServerConnection;

  usersUnfiltered: UserExtendedDTO[] | undefined;

  protected search = "";
  protected order: UserOrder | null = "DEFAULT"; // null if the user deselects the current order

  groups: GroupDTO[] | undefined;

  protected loading = false;

  ngOnInit(): void {
    this.reload();
  }

  protected reload() {
    this.loading = true;
    // errors are shown by the default rest error handler
    forkJoin({
      users: this.connection.rest.userController.users(),
      groups: this.connection.rest.groupController.all(),
    }).pipe(finalize(() => this.loading = false))
      .subscribe(({users, groups}) => {
        this.usersUnfiltered = users;
        this.groups = groups;
      });
  }

  /** the users matching the search in the selected order, dates are sorted newest first */
  protected get usersFiltered(): UserExtendedDTO[] {
    const search = this.search.toLowerCase();
    const users = this.usersUnfiltered!.filter(user => user.username.toLowerCase().includes(search));
    switch (this.order) {
      case "USERNAME":
        return users.sort((a, b) => a.username.localeCompare(b.username));
      case "LAST_SEEN":
        return users.sort((a, b) => this.timestamp(b.lastSeen) - this.timestamp(a.lastSeen));
      case "KNOWN_SINCE":
        return users.sort((a, b) => this.timestamp(b.knownSince) - this.timestamp(a.knownSince));
      default:
        return users;
    }
  }

  /** users that were never seen have no date and count as the oldest */
  private timestamp(date: string | undefined) {
    return date ? new Date(date).getTime() : 0;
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
}

type UserOrder = "DEFAULT" | "USERNAME" | "LAST_SEEN" | "KNOWN_SINCE";
