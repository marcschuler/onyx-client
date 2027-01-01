import {Component, Input, inject, Output, EventEmitter} from '@angular/core';
import {MarkdownMessageContentDTO, MessageDTO} from "@api";
import {AsyncPipe, NgClass} from '@angular/common';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {IdenticonPipe} from '@shared/pipes/identicon-pipe';
import {MarkdownPipe} from '@shared/pipes/markdown-pipe';
import {UserDatePipe} from '@shared/pipes/user-date-pipe';
import {StorageService} from '@core/storage/storage-service';
import {LucideDynamicIcon, LucideGhost, LucideMessageSquareReply} from '@lucide/angular';
import {StorageFileURLPipe} from '@shared/pipes/avatar-pipe';
import {asTypeFile, asTypeMarkdown, asTypeText, MessageContent} from '../message-content/message-content';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {MessageContextMenu} from '../message-context-menu/message-context-menu';
import {ProfileImage} from '@shared/ui/profile-image/profile-image';
import {ReactionGroup, ReactionGroupingPipe} from '@shared/pipes/reaction-grouping-pipe';
import {ToggleButton} from '@shared/ui/toggle-button/toggle-button';
import {Icons} from '@shared/icons';

@Component({
  selector: 'app-message',
  imports: [
    MarkdownPipe,
    UserDatePipe,
    LucideDynamicIcon,
    LucideMessageSquareReply,
    StorageFileURLPipe,
    MessageContent,
    ProfileImage,
    ReactionGroupingPipe,
    ToggleButton,
    LucideGhost,
  ],
  templateUrl: './message.html',
  styleUrl: './message.css',
})
export class Message {
  protected interfaceService = inject(StorageService);
  protected contextMenuService = inject(ContextMenuService);

  @Input() message!: MessageDTO;
  @Input() previousMessage: MessageDTO | undefined;

  @Input() replyLayer: number = 0;

  @Input() connection!: WebSocketServerConnection;
  @Output() onReply: EventEmitter<MessageDTO> = new EventEmitter<MessageDTO>();

  protected readonly Icons = Icons;
  protected readonly asTypeMarkdown = asTypeMarkdown;
  protected readonly asTypeFile = asTypeFile;

  protected openMessageContextMenu(event: MouseEvent) {
    const menu = this.contextMenuService.openContextMenu(MessageContextMenu, event, {
      connection: this.connection,
      message: this.message,
    });
    menu.componentRef.instance.onReply.subscribe((message) => {
      this.onReply.emit(message);
    })
  }

  protected openClientContextMenu($event: PointerEvent) {
    this.contextMenuService.openClientContextMenu(this.message.user, this.connection, $event);
  }

  protected readonly asTypeText = asTypeText;
  protected readonly MESSAGE_REPLY_MAXSHOWN = MESSAGE_REPLY_MAXSHOWN;


  protected reactionTitle(reactions: ReactionGroup) {
    return reactions.emoji + " from " + reactions.reactions.map(reaction => reaction.user.username)
      .join(", ");
  }

  protected isEmojiActive(reactions: ReactionGroup) {
    return reactions.reactions.find(reaction => reaction.user.id == this.connection.me.id)
      != undefined;

  }

  protected react(emoji: string, active: boolean) {
    const request = active ? this.connection.rest.chatController.removeReaction(this.message.chatId, this.message.id, emoji)
      : this.connection.rest.chatController.addReaction(this.message.chatId, this.message.id, emoji)

    request.subscribe(() => {
    });
  }

  protected hideUserDetails(previousMessage: MessageDTO | undefined, message: MessageDTO): boolean {
    if (!previousMessage)
      return false;
    if (previousMessage.user.id !== message.user.id)
      return false;
    const diff = new Date(message.timestamp).getTime() - new Date(previousMessage.timestamp).getTime();
    return diff < 60 * 60 * 1000;
  }
}

const MESSAGE_REPLY_MAXSHOWN = 2;
