import {Component, EventEmitter, inject, Input, Output} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {GroupDTO} from '@api';
import {Setting} from '@shared/ui/setting/setting';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';

@Component({
  selector: 'app-groups-administration-panel',
  imports: [
    FormsModule,
    Setting,
    SettingGroup
  ],
  templateUrl: './groups-administration-panel.html',
  styleUrl: './groups-administration-panel.css',
})
export class GroupsAdministrationPanel {

  private toastService = inject(ToastService);

  @Input() connection!: WebSocketServerConnection;

  @Output() onGroupCreated = new EventEmitter<GroupDTO>();


  protected groupName: string = "";

  protected createGroup() {
    this.connection.rest.groupController.create({
      name: this.groupName,
      labeled: false,
      defaultForNewUsers: false,
      description: ""
    }).subscribe((group) => {
      this.toastService.create({
        title: "Group created",
        type: ToastType.Success
      })
      this.groupName = "";
      this.onGroupCreated.emit(group)
    });
  }
}
