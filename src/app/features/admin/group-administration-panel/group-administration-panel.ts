import {Component, Input, inject, Output, EventEmitter} from '@angular/core';
import {WebSocketServerConnection} from "@core/connection/web-socket-server-connection";
import {GroupDTO} from '@api';
import {FormsModule} from '@angular/forms';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {Toggle} from '@shared/ui/toggle/toggle';
import {MultiSelect} from '@shared/ui/multi-select/multi-select';
import {SelectItem} from '@shared/ui/multi-select/select-item/select-item';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-group-administration-panel',
  imports: [
    FormsModule,
    Toggle,
    SettingGroup,
    Setting
  ],
  templateUrl: './group-administration-panel.html',
  styleUrl: './group-administration-panel.css',
})
export class GroupAdministrationPanel {
  private toastService = inject(ToastService);
  private contextMenuService = inject(ContextMenuService);


  @Input() connection!: WebSocketServerConnection;
  @Input() group!: GroupDTO;
  @Input() groups!: GroupDTO[];
  @Output() groupsChange = new EventEmitter<GroupDTO[]>();

  deleteGroup() {
    this.contextMenuService.openDialog({
      title: "Delete Group?",
      content: "The group will be deleted and all users removed from the group?",
      buttons: [BUTTON_CANCEL, BUTTON_DELETE.asCallback(() => {
        this.connection.rest.groupController._delete(this.group.id).subscribe(value => {
          this.toastService.create({
            type: ToastType.Success,
            title: 'Group ' + this.group.name + ' deleted'
          })
          this.groups?.splice(this.groups.indexOf(this.group), 1);
        });
      })]
    })
  }

  updateGroup() {
    this.connection.rest.groupController.edit(this.group.id, this.group).subscribe(value => {
      this.toastService.create({
        type: ToastType.Success,
        title: 'Group ' + value.name + ' updated'
      });
    })

  }
}
