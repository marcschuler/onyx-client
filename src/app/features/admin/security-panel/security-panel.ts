import {Component, inject, Input} from '@angular/core';
import {WebSocketServerConnection} from "@core/connection/web-socket-server-connection";
import {FormsModule} from '@angular/forms';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-security-panel',
  imports: [
    FormsModule,
    SettingGroup,
    Setting
  ],
  templateUrl: './security-panel.html',
  styleUrl: './security-panel.css',
})
export class SecurityPanel {
  @Input() connection!: WebSocketServerConnection;

  protected toastService = inject(ToastService);

  protected password: string = "";

  savePassword() {
    const password = this.password == "" ? undefined : this.password;
    this.connection.rest.serverController.setPassword(this.connection.server.info.id, {
      password: password
    }).subscribe(() => {
      this.toastService.create({
        type: ToastType.Success,
        title: "Server password changed",
        message: "Server password has been " + (password ? "added" : "removed")
      })
    })
  }
}
