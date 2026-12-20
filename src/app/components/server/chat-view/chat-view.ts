import {
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
  ViewChild,
  inject
} from '@angular/core';
import {FormsModule} from "@angular/forms";
import {LucideDynamicIcon, LucideFileUp, LucideSend} from '@lucide/angular';
import {Icons} from '../../../icons';
import {WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {deleteInList} from '../../../services/Util';
import {ToastService, ToastType} from '../../../services/ui/toast-service';
import {MessageHandler, WebSocketService} from '../../../services/websocket/web-socket-service';
import {MessageDTO} from '../../../../api/onyx-server/model/messageDTO';
import {NOTIFICATION_MESSAGE_NEW, NotificationService} from '../../../services/notification.service';
import {Message} from './message/message';
import {MessageService} from '../../../services/message-service';
import {
  ChannelDTO,
  ChatMessageEvent,
  FileMessageContentDTO,
  MarkdownMessageContentDTO, MessageCreationDTOContentInner, MessageDeleteEvent, MessageReactionAddEvent,
  MessageReactionRemoveEvent
} from '../../../../api/onyx-server';
import {MessageContent} from '../../chat/message-content/message-content';
import {Chip} from '../../ui/chip/chip';
import {PreviewImage} from '../../ui/preview-image/preview-image';
import {removeItemFromList} from '../../../util';
import {mimeTypeHasImagePreview} from '../../../mimetype-icons';
import {ToggleButton} from '../../ui/toggle-button/toggle-button';
import {FileUploadService, UploadState, UploadType} from '../../../services/rest/file-upload-service';
import {StorageService} from '../../../services/storage.service';

@Component({
  selector: 'app-chat-view',
  imports: [
    FormsModule,
    LucideDynamicIcon,
    LucideFileUp,
    LucideSend,
    Message,
    MessageContent,
    Chip,
    PreviewImage,
    ToggleButton,
  ],
  templateUrl: './chat-view.html',
  styleUrl: './chat-view.css'
})
export class ChatView implements OnInit, OnDestroy, OnChanges, OnDestroy {
  private toastService = inject(ToastService);
  private webSocketService = inject(WebSocketService);
  private messageService = inject(MessageService);
  private notificationService = inject(NotificationService);
  private fileUploadService = inject(FileUploadService);

  protected interfaceSettings = inject(StorageService).interface;
  protected readonly Icons = Icons;

  @Input() channelId!: string;
  @Input() connection!: WebSocketServerConnection;
  @Input() chatMode!: ChannelDTO.ChatModeEnum | undefined;

  messages: MessageDTO[] = [];
  currentPage: number | undefined = undefined;
  attachments: UploadState[] = [];

  protected message = "";

  protected reply: MessageDTO | undefined = undefined;

  @ViewChild('messageList') private messageListElement!: ElementRef;

  @ViewChild('moreMessages') set moreMessagesElement(element: ElementRef) {
    if (element) {
      this.observeMessageList(element);
    }
  }

  private moreMessagesObserver?: IntersectionObserver;

  ngOnInit(): void {
    this.webSocketService.addHandler(ChatMessageEvent.TypeEnum.ChatMessageEvent, this.onNewMessage);
    this.webSocketService.addHandler(MessageDeleteEvent.TypeEnum.MessageDeleteEvent, this.onMessageDelete);
    this.webSocketService.addHandler(MessageReactionAddEvent.TypeEnum.MessageReactionAddEvent, this.onMessageReactionAdd);
    this.webSocketService.addHandler(MessageReactionRemoveEvent.TypeEnum.MessageReactionRemoveEvent, this.onMessageReactionRemove);
    this.initMessages();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["channelId"]) {
      this.messages = [];
      this.reply = undefined;
      this.initMessages();
    }
  }

  ngOnDestroy(): void {
    this.webSocketService.removeHandler(this.onNewMessage);
    this.moreMessagesObserver?.disconnect()
  }

  observeMessageList(element: ElementRef) {
    if (this.moreMessagesObserver) return;
    this.moreMessagesObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          console.log("Loading older messages")
          this.loadMessages(); // your function
        }
      });
    }, {threshold: 0.1}); // 0.1 = 10% visible triggers it

    this.moreMessagesObserver.observe(element.nativeElement);
  }

  initMessages() {
    const channel = this.connection.channel(this.channelId);
    this.messages = [];
    this.currentPage = undefined;
    this.connection.rest.chatController.messagesLatest(channel!.chatId, 50).subscribe(messages => {
      this.addMessageToList(messages.content || []);
      this.currentPage = messages.pageable?.pageNumber || undefined;
      console.log("chat-view: Got newest " + messages.content?.length + " messages from " + messages.totalElements + " in chat")
    });
  }

  protected loadMessages() {
    if (this.currentPage == undefined || this.currentPage == 0) {
      console.error("chat-view: could not load more messages. Current page is " + this.currentPage);
      return;
    }
    console.log("chat-view: current page is " + this.currentPage + ". Loading page " + (this.currentPage - 1));
    const channel = this.connection.channel(this.channelId);
    this.connection.rest.chatController.messages(channel!.chatId, {
      page: this.currentPage - 1,
      size: 50
    }).subscribe(messages => {
      this.addMessageToList(messages.content || []);
      this.currentPage = messages.pageable?.pageNumber || undefined;
      console.log("chat-view: Got newest " + messages.content?.length + " messages from " + messages.totalElements + " in chat")
    });
  }


  addMessageToList(messages: MessageDTO[]) {
    for (const message of messages) {
      this.messages.push(message);
    }
    //remove duplicates, e.g. from duplicate calls to updateMessages
    this.messages = this.messages.filter(
      (item, index, self) => index === self.findIndex(i => i.id === item.id)
    );

    // sort the messages by id
    this.messages.sort((a, b) => {
      return a.id.localeCompare(b.id);
    })
    setTimeout(() => {
      this.messageListElement.nativeElement.scrollTop = this.messageListElement.nativeElement.scrollHeight;
    }, 100)
  }

  sendMessage(event?: KeyboardEvent) {
    if (event && !event.shiftKey) {
      event.preventDefault();
    }
    if (this.message.length == 0 && this.attachments.length == 0) {
      this.toastService.create({
        title: "Empty message",
        message: "The message cannot be empty",
        type: ToastType.Warning,
      });
      return;
    }
    if (this.attachments.filter(a => !a.done).length > 0) {
      this.toastService.create({
        title: "Uploads in progress",
        message: "There are uploads in progress. You can't send a message with incomplete uploads",
        type: ToastType.Warning,
      })
      return;
    }
    const channel = this.connection.channel(this.channelId);
    if (!channel) {
      return;
    }

    const content: MessageCreationDTOContentInner[] = [];

    this.attachments.forEach(attachment => {
      content.push({
        type: "FILE",
        file: attachment.file!, //TODO check if upload is finished
      } as FileMessageContentDTO)
    })

    const message = this.messageService.convertLinksToMarkdownLinks(this.message);
    if (this.message.length != 0)
      content.push({
        text: message,
        type: this.interfaceSettings.state.chat.markdown ? "MARKDOWN" : "TEXT",
        repliesTo: this.reply ? this.reply.id : undefined
      } as MarkdownMessageContentDTO);

    console.log("chat-view: sending message to channel/chat " + channel.id + "/" + channel.chatId, content);
    this.connection.rest.chatController.message(channel.chatId, {
      repliesTo: this.reply ? this.reply.id : undefined,
      content: content
    }).subscribe(() => {
      this.message = "";
      this.attachments = [];
      this.reply = undefined;
    })
  }

  protected async openFileUploadDialog($event?: any) {
    this.fileUploadService.fileFromDropOrDialog($event).then(
      file => {
        if (!file)
          return;
        this.fileUploadService.uploadFile(this.connection, file, UploadType.DEFAULT).subscribe(state => {
          const existing = this.attachments.findIndex(a => a.id == state.id);
          if (existing == -1) {
            this.attachments.push(state);
          } else {
            this.attachments[existing] = state;
          }
        })
      }
    )
  }

  protected removeAttachment(attachment: UploadState) {
    removeItemFromList(this.attachments, attachment);
  }

  onNewMessage: MessageHandler<ChatMessageEvent> = (event: ChatMessageEvent, connection) => {
    console.log("chat-view: received new message " + JSON.stringify(event));
    if (!this.connection.selectedChannel) {
      console.log("chat-view: Ignoring message, no channel selected");
      return;
    }
    const currentChatId = connection.channel(this.connection.selectedChannel)?.chatId;
    if (currentChatId != event.chatId) {
      console.log("chat-view: Ignoring message, other chat selected (" + currentChatId + "!=" + event.chatId + ")");
      return;
    }
    this.addMessageToList([event.message]);
    if (event.message.user.id !== connection.identity.id)
      this.notificationService.notify(NOTIFICATION_MESSAGE_NEW)
  };

  onMessageDelete: MessageHandler<MessageDeleteEvent> = (event: MessageDeleteEvent, connection: WebSocketServerConnection) => {
    const message = this.messages.find(msg => msg.id === event.id);
    if (message) {
      console.log("chat-view: message in view deleted", message);
      deleteInList(this.messages, message);
    } else {
      console.log("chat-view: message deleted but not in view", event);
    }
  }

  onMessageReactionAdd: MessageHandler<MessageReactionAddEvent> = (event: MessageReactionAddEvent, connection: WebSocketServerConnection) => {
    const message = this.messages.find(message => event.reaction.messageId == message.id);
    if (message){
      message.reactions = [...message.reactions, event.reaction];
    }
  }


  onMessageReactionRemove: MessageHandler<MessageReactionRemoveEvent> = (event: MessageReactionRemoveEvent, connection: WebSocketServerConnection) => {
    const message = this.messages.find(message => event.messageId == message.id);
    if (message){
      message.reactions = message.reactions.filter(reaction => reaction.id != event.reactionId);
    }

  }

  protected setReply($event: MessageDTO | undefined) {
    this.reply = $event;
    console.log("ui:chat-view: replying to ", $event)
  }

  protected readonly mimeTypeHasImagePreview = mimeTypeHasImagePreview;
  removeOperationIdPrefix = true

  protected changeMarkdownState(useMarkdown: boolean) {
    this.interfaceSettings.state.chat.markdown = useMarkdown;

  }

  protected dateDidChange(previousMessage: MessageDTO | undefined, msg: MessageDTO) {
    if (!previousMessage) return true;
    return new Date(previousMessage.timestamp).toDateString() != new Date(msg.timestamp).toDateString();
  }

  protected toDate(msg: MessageDTO) {
    const date = new Date(msg.timestamp).toDateString();
    const today = new Date();
    if (date == today.toDateString()) return "Today";
    today.setDate(today.getDate() - 1);
    if (date == today.toDateString()) return "Yesterday";
    return date;
  }
}
