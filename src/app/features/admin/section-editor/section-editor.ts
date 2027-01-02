import {Component, inject, Input} from '@angular/core';
import {ToastService, ToastType} from '@core/notification/toast-service';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ChannelDTO, SectionDTO} from '@api';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {
  PermissionOverwritePanel
} from '../permission-overwrite-panel/permission-overwrite-panel';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {Setting} from '@shared/ui/setting/setting';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';

@Component({
  selector: 'app-section-editor',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    PermissionOverwritePanel,
    Setting,
    SettingGroup
  ],
  templateUrl: './section-editor.html',
  styleUrl: './section-editor.css',
})
export class SectionEditor {
  private toastService = inject(ToastService);
  private contextMenuService = inject(ContextMenuService);


  @Input() connection!: WebSocketServerConnection;
  @Input() sectionId!: string;

  section: SectionDTO | undefined;

  ngOnInit(): void {
    this.connection.rest.sectionController.section(this.sectionId)
      .subscribe(channel => this.section = channel);
  }

  protected save() {
    this.connection.rest.sectionController.edit(this.sectionId, this.section!)
      .subscribe(channel => {
          this.section = channel;
          this.toastService.create({
            title: "Channel edited",
            type: ToastType.Success
          })
        });
  }

  protected delete() {
    this.contextMenuService.openDialog({
      title: 'Delete this section?',
      content: 'The section "' + this.section!.name + '" will be deleted.',
      buttons: [
        BUTTON_CANCEL,
        BUTTON_DELETE.asCallback(() => {
          this.connection.rest.sectionController._delete(this.sectionId)
            .subscribe(() => {
              this.toastService.create({
                title: "Section deleted",
                type: ToastType.Success
              })
            });
        })
      ]
    });
  }



}
