import {Component, inject, Input} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {UserSimpleDTO} from '@api';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {POPUP_CONTEXT} from '@shared/popup/context-menu-service';
import {MultiSelect} from '@shared/ui/multi-select/multi-select';
import {SelectItem} from '@shared/ui/multi-select/select-item/select-item';

/**
 * Asks for a reason and bans the user from the server
 */
@Component({
  selector: 'app-ban-dialog',
  imports: [
    FormsModule,
    MultiSelect,
    SelectItem,
  ],
  templateUrl: './ban-dialog.html',
  styleUrl: './ban-dialog.css',
})
export class BanDialog {
  @Input() user!: UserSimpleDTO;
  @Input() connection!: WebSocketServerConnection;

  private toastService = inject(ToastService);
  private popup = inject(POPUP_CONTEXT);

  protected reason = "";
  protected banning = false;


  protected temporary = false;
  protected temporaryBanValue: number = 1;
  protected temporaryBanModifier: string = "H";

  protected ban() {
    this.banning = true;
    this.connection.rest.userController.ban(this.user.id, {
      reason: this.reason.length>0? this.reason: undefined,
      duration: this.temporary?('PT' + this.temporaryBanValue + this.temporaryBanModifier): undefined
    })
      .subscribe({
        next: () => {
          this.toastService.create({
            type: ToastType.Success,
            title: "User '" + this.user.username + "' banned"
          });
          this.popup.close();
        },
        // errors are shown by the default rest error handler
        error: () => this.banning = false,
      });
  }

  protected cancel() {
    this.popup.close();
  }
}
