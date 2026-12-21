import {Component, ElementRef, HostListener, inject, Input, OnDestroy, signal, ViewChild} from '@angular/core';
import {NgStyle} from '@angular/common';
import {PeerConnectionService} from '../../../services/peer/peer-connection-service';
import {MediaService} from '../../../services/peer/media-service';
import {TrackType} from '../../../services/peer/MediaTracker';
import {ConnectedClient} from '../../../services/peer/PeerConnection';
import {StorageService} from '../../../services/storage.service';
import {bestGridLayout, MIN_TILE_WIDTH} from '../../../services/Util';
import {WebSocketServerConnection} from '../../../services/websocket/WebSocketServerConnection';
import {TrackMetadataMessage} from '../../../../api/onyx-server';
import {PeerView} from '../peer-view/peer-view';

/**
 * A single stream shown in the talk view
 */
interface Tile {
  stream: MediaStream;
  type: TrackMetadataMessage.LabelEnum;
  client?: ConnectedClient; // undefined for our own streams
  hasVideo: boolean;
}

/**
 * All streams of the current call. Plays the call audio, so it has to stay open while we are connected -
 * no matter which channel or page is shown below.
 */
@Component({
  selector: 'app-talk-view',
  imports: [
    PeerView,
    NgStyle,
  ],
  templateUrl: './talk-view.html',
})
export class TalkView implements OnDestroy {
  protected peerConnectionService = inject(PeerConnectionService);
  protected mediaService = inject(MediaService);
  protected interfaceService = inject(StorageService);

  @Input() connection!: WebSocketServerConnection;

  @ViewChild('talkView') talkViewContainer!: ElementRef;

  // the grid is inside an @if, so (re)observe it whenever it appears
  @ViewChild('peerGrid') set peerGridContainer(element: ElementRef<HTMLElement> | undefined) {
    this.resizeObserver.disconnect();
    if (element)
      this.resizeObserver.observe(element.nativeElement);
  }

  resizing = false;

  // size of the grid container. A signal, so the view updates although ResizeObserver runs outside of zone.js
  private gridSize = signal({width: 0, height: 0});
  private resizeObserver = new ResizeObserver(([entry]) =>
    this.gridSize.set({width: entry.contentRect.width, height: entry.contentRect.height}));

  ngOnDestroy(): void {
    this.resizeObserver.disconnect();
  }

  /**
   * All streams to show: our own first, then the ones of our peers
   */
  protected get tiles(): Tile[] {
    const tiles: Tile[] = [];
    const add = (stream: MediaStream | undefined, type: TrackMetadataMessage.LabelEnum, client?: ConnectedClient) => {
      if (stream && stream.getTracks().length > 0)
        tiles.push({stream, type, client, hasVideo: stream.getVideoTracks().length > 0});
    };
    const local = this.mediaService.localStream;
    add(local.cameraMic, 'CAMERAMIC');
    add(local.screen, 'SCREEN');
    for (const client of this.peerConnectionService.connectedClients) {
      add(client.peerConnection.streams.screen, 'SCREEN', client);
      add(client.peerConnection.streams.cameraMic, 'CAMERAMIC', client);
    }
    return tiles;
  }

  /**
   * Without any video stream, every tile is shown in the grid (audioTiles is empty).
   * With video, audio-only tiles get a small row on top and only video tiles are in the grid.
   */
  protected get talkTiles(): { audioTiles: Tile[], gridTiles: Tile[] } {
    const tiles = this.tiles;
    const videoTiles = tiles.filter(t => t.hasVideo);
    if (videoTiles.length === 0)
      return {audioTiles: [], gridTiles: tiles};
    return {audioTiles: tiles.filter(t => !t.hasVideo), gridTiles: videoTiles};
  }

  protected layout(count: number) {
    const {width, height} = this.gridSize();
    return bestGridLayout(count, width, height, 16 / 9, 8, MIN_TILE_WIDTH);
  }

  /**
   * Resizing
   */
  startResizing($event: MouseEvent) {
    this.resizing = true;
    $event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (!this.resizing) return;

    const containerTop = this.talkViewContainer.nativeElement.getBoundingClientRect().top;
    const viewportHeight = window.innerHeight;

    // Mouse position relative to the container top
    let newHeightVh = ((event.clientY - containerTop) / viewportHeight) * 100;

    // Clamp between min and max vh
    if (newHeightVh < 10) newHeightVh = 10;
    if (newHeightVh > 90) newHeightVh = 90;

    this.interfaceService.interface.state.channelSplitSize.peerView = newHeightVh;
  }

  @HostListener('document:mouseup')
  stopResizing() {
    if (this.resizing) {
      this.resizing = false;
      this.interfaceService.interface.save();
    }
  }

  protected readonly TrackType = TrackType;
}
