import {Component, inject, Input, OnChanges} from '@angular/core';
import {DatePipe} from "@angular/common";
import {LucideCircleSlash, LucideUserCheck, LucideUserPlus} from "@lucide/angular";
import {MultiSelect} from "../../../../../components/ui/multi-select/multi-select";
import {ProfileImage} from "../../../../../components/client/profile-image/profile-image";
import {SelectItem} from "../../../../../components/ui/multi-select/select-item/select-item";
import {GroupDTO} from '../../../../../../api/onyx-server';
import {WebSocketServerConnection} from '../../../../../services/websocket/WebSocketServerConnection';
import {ToastService, ToastType} from '../../../../../services/ui/toast-service';
import {replaceInList} from '../../../../../util';
import {UserExtendedDTO} from '../../../../../../api/onyx-server';
import {BanDialog} from '../../../../../components/client/ban-dialog/ban-dialog';
import {ContextMenuService} from '../../../../../services/ui/context-menu-service';

@Component({
  selector: 'app-user-entry',
  imports: [
    DatePipe,
    LucideCircleSlash,
    LucideUserCheck,
    LucideUserPlus,
    MultiSelect,
    ProfileImage,
    SelectItem
  ],
  templateUrl: './user-entry.html',
  styleUrl: './user-entry.css',
})
export class UserEntry implements OnChanges {
  private toastService = inject(ToastService);
  private contextMenuService = inject(ContextMenuService);


  @Input() user!: UserExtendedDTO;
  @Input() users!: UserExtendedDTO[];
  @Input() groups!: GroupDTO[];
  @Input() connection!: WebSocketServerConnection;


  userGroups!: GroupDTO[];

  ngOnChanges(changes: any): void {
    this.initGroups();
  }

  initGroups() {
    this.userGroups = this.groups.filter(g => this.user.groups.map(g2 => g2.id).includes(g.id));
  }


  protected ban(user: UserExtendedDTO) {
    this.contextMenuService.openPopup(BanDialog, {
      user: this.user,
      connection: this.connection,
    }, {
      closeButton: true,
      fullHeight: false,
    });
  }

  protected unban(user: UserExtendedDTO) {
    this.connection.rest.userController.unban(user.id)
      .subscribe(value => {
        this.toastService.create({
          title: "User set to active",
          type: ToastType.Success
        })
        replaceInList(this.users!, user, value);
      })
  }


  protected addGroup($event: GroupDTO) {
    console.log("adding group", $event);
    this.connection.rest.userController.groupsPut(this.user.id, $event.id)
      .subscribe(value => {

      })

  }

  protected removeGroup($event: GroupDTO) {
    console.log("removing group", $event);
    this.connection.rest.userController.groupsDelete(this.user.id, $event.id)
      .subscribe(value => {

      })
  }
}
