import { Component, Input, OnChanges, OnInit, inject } from '@angular/core';
import {Section, WebSocketServerConnection} from '../../../../../services/websocket/WebSocketServerConnection';
import {ToastService, ToastType} from '../../../../../services/ui/toast-service';
import {CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList} from '@angular/cdk/drag-drop';
import {LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '../../../../../icons';

@Component({
  selector: 'app-channel-administration-panel',
  imports: [
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
    LucideDynamicIcon,
  ],
  templateUrl: './channel-administration-panel.html',
  styleUrl: './channel-administration-panel.css'
})
export class ChannelAdministrationPanel implements OnInit, OnChanges {
  private toastService = inject(ToastService);
  protected readonly Icons = Icons;

  @Input() connection!: WebSocketServerConnection;

  dropListSections: string[] = [];


  ngOnChanges() {
    this.update();
  }

  ngOnInit(): void {
    this.update();
  }

  update() {
    this.dropListSections = this.connection.server.sections.map(s => 'droplist-section-' + s.id);
  }

  protected dropChannel(event: CdkDragDrop<Section, any>) {
    const channel = event.previousContainer.data.channels[event.previousIndex];
    const newOrder = event.currentIndex;
    console.log("moved channel " + channel.name + " (" + channel.id + ") to order " + newOrder + " (from " + event.previousIndex + ")")

    if (event.previousContainer === event.container) {
      if (event.currentIndex == event.previousIndex) {
        console.log("ignoring reordering")
        return;
      }
      this.connection.rest.channelController.order(channel.id, newOrder)
        .subscribe(value => {
        })
    } else {
      console.log("  -> also changed section " + event.previousContainer.data.name + "(" + event.previousContainer.data.id + ") -> " + event.container.data.name + "(" + event.container.data.id + ")")
      this.connection.rest.channelController.move(channel.id, event.container.data.id, newOrder)
        .subscribe(value => {
        })
    }
  }

  protected dropSection(event: CdkDragDrop<Section, any>) {
    const section = this.connection.server.sections[event.previousIndex];
    const newOrder = event.currentIndex;
    console.log("moved section " + section.name + " (" + section.id + ") from " + event.previousIndex + " -> " + event.currentIndex);
    if (event.currentIndex == event.previousIndex) {
      console.log("ignoring reordering")
      return;
    }
    this.connection.rest.sectionController.order(section.id, newOrder)
      .subscribe(() => {
      });
  }

  protected createChannel(section: Section) {
    this.connection.rest.channelController.create({
      name: "Channel",
      sectionId: section.id,
      order: section.channels.length,
    }).subscribe(value => {
      this.toastService.create({
        title: "Channel created",
        type: ToastType.Success
      })
    })
  }

  protected createSection() {
    this.connection.rest.sectionController.create({
      name: "Section"
    }).subscribe(value => {
      this.toastService.create({
        title: "Section created",
        type: ToastType.Success
      })
    })
  }



}
