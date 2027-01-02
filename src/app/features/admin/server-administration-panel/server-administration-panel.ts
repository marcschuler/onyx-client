import {Component, Input, OnChanges, OnInit, inject} from '@angular/core';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Spinner} from "@shared/ui/spinner/spinner";
import {ToastService, ToastType} from '@core/notification/toast-service';
import {
  FileDTO,
  MarkdownMessageContentDTO,
  MessageContentDTO,
  ServerDTO
} from '@api';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {asTypeMarkdown} from '@features/chat/message-content/message-content';
import {CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList} from '@angular/cdk/drag-drop';
import {LucideDynamicIcon, LucideTextInitial} from '@lucide/angular';
import {Icons} from '@shared/icons';
import {deleteInList, reorderListItem} from '@core/util/app-util';
import {moveDownInList, moveUpInList} from '@core/util/list-util';
import {PreviewImage} from '@shared/ui/preview-image/preview-image';
import {FileUploadService, UploadState, UploadType} from '@core/connection/file-upload-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {EmojiPicker} from '@shared/ui/emoji-picker/emoji-picker';
import {SplitPanelDivider} from '@shared/ui/split-panel/split-panel-divider/split-panel-divider';
import {Setting} from '@shared/ui/setting/setting';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';

@Component({
  selector: 'app-server-administration-panel',
  imports: [
    ReactiveFormsModule,
    Spinner,
    FormsModule,
    CdkDragHandle,
    LucideDynamicIcon,
    LucideTextInitial,
    CdkDrag,
    CdkDropList,
    PreviewImage,
    EmojiPicker,
    Setting,
    SettingGroup
  ],
  templateUrl: './server-administration-panel.html',
  styleUrl: './server-administration-panel.css'
})
class ServerAdministrationPanel implements OnChanges, OnInit {
  private toastService = inject(ToastService);
  private fileUploadService = inject(FileUploadService);
  private contextMenuService = inject(ContextMenuService);
  protected readonly Icons = Icons;

  @Input() connection!: WebSocketServerConnection;

  server: ServerDTO | undefined;

  serverIconUpload: UploadState | undefined;


  ngOnChanges() {
    this.update();
  }

  ngOnInit(): void {
    this.update();
  }

  update() {
    this.connection.rest.serverController.get(this.connection.server.info.id)
      .subscribe(server => {
        this.server = server;
        console.log("got server " + JSON.stringify(server))
      })
  }

  saveServerInfo() {
    if (!this.server) {
      console.warn("No server dto available - this should not happen");
      return;
    }
    this.connection.rest.serverController.edit(this.server.id, {
      name: this.server.name,
      settings: {
        reactionEmojis: this.server.settings.reactionEmojis,
      },
      description: this.server.description
    } as ServerDTO).subscribe(server => {
      this.server = server;
      this.toastService.create({
        title: "Server updated",
        message: "",
        type: ToastType.Success
      })
    });
  }

  protected async uploadServerIcon($event?: any) {
    if (this.serverIconUpload)
      return;
    this.fileUploadService.fileFromDropOrDialog($event).then(
      file => {
        if (!file)
          return;
        this.fileUploadService.uploadFile(this.connection, file, UploadType.SERVER_ICON).subscribe(state => {
          if (state.done) {
            this.serverIconUpload = undefined;
          } else {
            this.serverIconUpload = state;
          }
        })
      }
    )
  }

  protected openEmojiPicker() {
    const {menu, componentRef} = this.contextMenuService.openPopup(EmojiPicker);
    const picker: EmojiPicker = componentRef.instance.childRef!.instance;
    picker.emojiSelected.subscribe(emoji => {
      if (this.server!.settings.reactionEmojis && this.server!.settings.reactionEmojis.includes(emoji))
        return;
      (this.server!.settings.reactionEmojis ??= []).push(emoji);
      this.contextMenuService.closeContextMenu(menu);
    });
  }

  protected addMarkdown() {
    this.server!.description.push({
      text: "",
      type: "MARKDOWN"
    } as MarkdownMessageContentDTO);
  }

  protected dropDescription(event: CdkDragDrop<any, any>) {
    const description = this.server!.description[event.previousIndex]!;
    const newOrder = event.currentIndex;
    console.log("moved description " + description.id + " from " + event.previousIndex + " -> " + event.currentIndex);
    reorderListItem(this.server!.description, description, newOrder, this.server!.description);
  }


  protected readonly asTypeMarkdown = asTypeMarkdown;

  protected onIconChange(file: FileDTO) {
    this.toastService.create({
      message: "Server icon changed",
      type: ToastType.Success
    })
  }

  protected deleteDescription(description: MessageContentDTO) {
    deleteInList(this.server!.description, description);
  }

  protected deleteIcon() {
    this.connection.rest.serverController.iconDelete(this.server!.id)
      .subscribe(_ => {
        this.toastService.create({
          message: "Server icon deleted",
          type: ToastType.Success
        })
      });

  }

  protected moveDescriptionUp(description: MessageContentDTO) {
    const descriptions = this.server!.description;
    moveUpInList(descriptions, descriptions.indexOf(description));
  }

  protected moveDescriptionDown(description: MessageContentDTO) {
    const descriptions = this.server!.description;
    moveDownInList(descriptions, descriptions.indexOf(description));
  }

  protected removeEmoji($index: number) {
    this.server!.settings.reactionEmojis!.splice($index, 1)
  }
}

export default ServerAdministrationPanel
