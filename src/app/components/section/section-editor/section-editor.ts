import {Component, inject, Input} from '@angular/core';
import {ToastService, ToastType} from '../../../services/ui/toast-service';
import {WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {ChannelDTO, SectionDTO} from '../../../../api/onyx-server';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {
  PermissionOverwritePanel
} from '../../../pages/main/server/admin-panel/permission-overwrite-panel/permission-overwrite-panel';

@Component({
  selector: 'app-section-editor',
  imports: [
    ReactiveFormsModule,
    FormsModule,
    PermissionOverwritePanel
  ],
  templateUrl: './section-editor.html',
  styleUrl: './section-editor.css',
})
export class SectionEditor {
  private toastService = inject(ToastService);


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
    this.connection.rest.sectionController._delete(this.sectionId)
      .subscribe(() => {
        this.toastService.create({
          title: "Section deleted",
          type: ToastType.Success
        })
      });
  }



}
