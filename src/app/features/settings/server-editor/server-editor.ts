import {Component, Input, OnInit, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {Popup} from '@shared/popup/popup/popup';
import {ServerDetails, ServerLoaderService} from '@core/connection/server-loader-service';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '@shared/icons';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-server-editor',
  imports: [
    FormsModule,
    LucideDynamicIcon,
    SettingGroup,
    Setting
  ],
  templateUrl: './server-editor.html',
  styleUrl: './server-editor.css',
})
export class ServerEditor implements OnInit {
  private serverLoaderService = inject(ServerLoaderService);
  private toastService = inject(ToastService);
  private contextMenuService = inject(ContextMenuService);
  protected readonly Icons = Icons;

  @Input() serverConnection!: ServerDetails;

  name!: string | undefined;
  url!: string;
  password: string = "";

  ngOnInit(): void {
    this.name = this.serverConnection.name;
    this.url = this.serverConnection.url;
    this.password = this.serverConnection.password || "";
  }

  save() {
    if (this.url === "") {
      this.toastService.create({
        type: ToastType.Error,
        message: "You have to provide a valid server URL"
      })
      return;
    }
    this.serverConnection.name = this.name;
    this.serverConnection.url = this.url;
    this.serverConnection.password = this.password == "" ? undefined : this.password;

    this.serverLoaderService.connections.put(this.serverConnection);
  }

  protected openDeletePopup() {
    this.contextMenuService.openDialog({
      title: 'Delete this connection?',
      buttons: [
        BUTTON_CANCEL,
        BUTTON_DELETE.asCallback(() => {
          console.log("Deleting server", this.serverConnection.id);
          this.serverLoaderService.connections.remove(this.serverConnection);
        })
      ],
      content: 'The server does not delete your personal data like profile image or messages.'
    })
  }
}
