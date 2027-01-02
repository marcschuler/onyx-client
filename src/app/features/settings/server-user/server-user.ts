import {Component, Input, inject} from '@angular/core';
import {FormsModule} from "@angular/forms";
import {LucideDynamicIcon} from "@lucide/angular";
import {Icons} from '@shared/icons';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {WebSocketService} from '@core/connection/web-socket-service';
import {FileDTO} from '@api';
import {PreviewImage} from '@shared/ui/preview-image/preview-image';
import {FileUploadService, UploadState, UploadType} from '@core/connection/file-upload-service';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-server-user',
  imports: [
    FormsModule,
    LucideDynamicIcon,
    PreviewImage,
    SettingGroup,
    Setting
  ],
  templateUrl: './server-user.html',
  styleUrl: './server-user.css',
})
export class ServerUser {
  private toastService = inject(ToastService);
  protected fileUploadService = inject(FileUploadService);
  protected readonly Icons = Icons;

  @Input() connection!: WebSocketServerConnection;

  inviteCode = "";
  avatarUpload: UploadState | undefined;

  protected onAvatarChange($event: FileDTO) {
    this.toastService.create({
      message: "Avatar updated",
      type: ToastType.Success
    })
  }


  protected deleteAvatar() {
    this.connection.rest.userController.avatarDelete(this.connection.me.id)
      .subscribe(_ => {
        this.toastService.create({
          message: "Avatar deleted",
          type: ToastType.Success
        })
      })
  }

  protected sendInviteCode() {
    this.connection.rest.userController.invite(this.connection.me.id, this.inviteCode)
      .subscribe(_ => {
        this.toastService.create({
          type: ToastType.Success,
          title: "Invite Code used"
        })
        this.inviteCode = "";
      })
  }

  protected async uploadAvatar($event?: any) {
    if (this.avatarUpload)
      return;
    this.fileUploadService.fileFromDropOrDialog($event).then(
      file => {
        if (!file)
          return;
        this.fileUploadService.uploadFile(this.connection, file, UploadType.USER_AVATAR).subscribe(state => {
          if (state.done) {
            this.avatarUpload = undefined;
          } else {
            this.avatarUpload = state;
          }
        })
      }
    )
  }

  protected deleteIcon() {
    this.connection.rest.userController.avatarDelete(this.connection.me.id)
      .subscribe(() => {
      });
  }
}
