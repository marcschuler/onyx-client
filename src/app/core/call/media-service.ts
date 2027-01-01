import {inject, Injectable, Injector} from '@angular/core';
import {PeerConnection, PeerStreams} from './peer-connection';
import {ToastService, ToastType} from '../notification/toast-service';
import {NotificationService} from '../notification/notification-service';

import {DeviceTrackType, getMediaTracker, TrackType} from './media-tracker';
import {PeerConnectionService} from './peer-connection-service';
import {TrackMetadataMessage} from '@api';
import {StorageService} from '../storage/storage-service';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {ScreenPicker} from '@features/call/screen-picker/screen-picker';

@Injectable({
  providedIn: 'root',
})
export class MediaService {

  private toastService = inject(ToastService);
  private injector = inject(Injector);
  private selectedDevices = inject(StorageService).media;

  /**
   * localStream and sharedStream are synced on it's content.
   * It's preferred by the RTC library.
   * No more then the three defined TrackTypes are allowed concurrently.
   */
  localStream: PeerStreams = {
    unknownStreams: new MediaStream(),
    talking: false
  };

  /**
   * A UI-compatible list of all three possible streams: mic, camera and screen
   * Is synced with localStream
   */
  sharedStreams: Partial<Record<TrackType, MediaStream | undefined>> = {
    [TrackType.Microphone]: undefined,
    [TrackType.Camera]: undefined,
    [TrackType.Screen]: undefined
  };

  /** The latest attempt to open a device per type. Older or cancelled attempts are not shared once they finish */
  private opening: Partial<Record<TrackType, symbol>> = {};

  /**
   * Switches the state of a track
   * Convenience method for our UI View to simply switch the state
   * @param type the track type
   */
  public async changeTrack(type: TrackType) {
    const media = this.sharedStreams[type];
    if (media) {
      await this.stopTrack(type);
    } else {
      await this.startTrack(type);
    }
  }


  /**
   * Starts a track of the given type
   * If the track already started, an error is displayed
   * @param type the track type
   */
  public async startTrack(type: TrackType) {
    console.log("peer: requesting track " + type)
    if (this.sharedStreams[type]) {
      console.warn("User tried to start the track " + type + " although it's already started")
      this.toastService.create({
        title: type + " is already shared",
        type: ToastType.Error,
        message: 'If the error persists, reload the page'
      });
      return;
    }

    await this.share(type, type === TrackType.Screen ? null : this.selectedDevices.state[type]);
  }

  /**
   * Saves the device and switches to it if the type is currently shared
   * @param type the track type
   * @param deviceId the device, null for the default device
   */
  public async selectDevice(type: DeviceTrackType, deviceId: string | null) {
    this.selectedDevices.state[type] = deviceId;
    await this.selectedDevices.save();
    if (this.sharedStreams[type])
      await this.share(type, deviceId);
  }

  /**
   * Lets the user choose a screen or window and shares it instead of the current one
   */
  public async selectScreen() {
    await this.share(TrackType.Screen, null);
  }

  /**
   * Opens a device and shares it. What is already shared keeps running until the new device is open.
   */
  private async share(type: TrackType, deviceId: string | null) {
    if (type === TrackType.Screen && this.opening[type])
      return; // the user is already choosing a screen

    const attempt = Symbol();
    this.opening[type] = attempt;
    try {
      const stream = type === TrackType.Screen ? await this.openScreen() : await getMediaTracker().openTrack(type, deviceId);
      if (!stream)
        return;
      if (this.opening[type] !== attempt) {
        console.log("peer: track: " + type + " was stopped or changed while opening, not sharing it");
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      if (this.sharedStreams[type])
        await this.stopTrack(type);

      this.sharedStreams[type] = stream;
      console.log("peer: activated track, adding to locals and " + this.getPeerConnectionService().connectedClients.length + " peers")
      stream.getTracks().forEach(track => {
        this.onLocalTrackAdd(track, type);
        track.onended = () => {
          console.log("peer: track: Track has ended");
          this.onLocalTrackRemove(track, stream);
          // ended externally (e.g. "stop sharing" in the OS/portal indicator): reset UI state
          // once every track of this stream is gone
          if (this.sharedStreams[type] === stream && stream.getTracks().every(t => t.readyState === 'ended')) {
            this.sharedStreams[type] = undefined;
            if (type === TrackType.Microphone)
              this.onMicrophoneLost();
          }
        };
      })
    } catch (e: any) {
      // cancelled in the system picker: browsers report NotAllowedError, Electron AbortError
      if (type === TrackType.Screen && (e.name === 'NotAllowedError' || e.name === 'AbortError')) {
        console.log("peer: track: screen selection was cancelled");
        return;
      }
      console.error("Could not open device", e);
      this.toastService.create({
        title: "Could not open device",
        message: ('message' in e) ? JSON.stringify(e.message) : "Unknown error",
        type: ToastType.Error,
      })
    } finally {
      if (this.opening[type] === attempt)
        this.opening[type] = undefined;
    }
  }

  /**
   * Browsers and Wayland show their own screen picker. Electron has none on Windows and X11, so we show ours.
   * @returns undefined if the user cancelled our picker
   */
  private async openScreen(): Promise<MediaStream | undefined> {
    const sources = await window.electronAPI?.getScreenSources();
    if (sources) {
      const source = await this.pickScreen(sources);
      if (!source)
        return undefined;
      await window.electronAPI!.selectScreenSource(source.id);
    }
    return getMediaTracker().openTrack(TrackType.Screen, null);
  }

  private pickScreen(sources: ScreenSource[]): Promise<ScreenSource | undefined> {
    return new Promise(resolve => {
      const {menu} = this.injector.get(ContextMenuService).openPopup(ScreenPicker, {
        sources: sources,
        onSelect: resolve
      }, {
        closeButton: true,
        fullHeight: false
      });
      menu.detachments().subscribe(() => resolve(undefined)); // closed without a selection
    });
  }

  /** e.g. a headset was unplugged: stay audible with the default microphone */
  private onMicrophoneLost() {
    this.toastService.create({
      title: 'Microphone disconnected',
      message: 'Switching to the default microphone',
      type: ToastType.Info,
    });
    this.share(TrackType.Microphone, null);
  }

  private onLocalTrackAdd(track: MediaStreamTrack, type: TrackType) {
    const stream = this.addTrackForPeerStream(this.localStream, track, this.typeToLabel(type));
    this.getPeerConnectionService().addTrackToPeers(track, stream, this.typeToLabel(type));
  }

  /**
   * Removes a track and stops it
   * @param track the track
   * @param stream the local stream
   */
  onLocalTrackRemove(track: MediaStreamTrack, stream: MediaStream) {
    console.log("peer: track: removing track", track);
    this.removeTrackFromPeerStream(this.localStream, track);

    try {
      this.getPeerConnectionService().removeTrackFromPeers(track);
    }catch (e: any) {
      console.error("Could not remove track from peers", e);
    }
    track.stop(); //must be called after removing from peers
  }

  addTrackForPeerStream(peerStream: PeerStreams, track: MediaStreamTrack, label: TrackMetadataMessage.LabelEnum) {
    let stream = label === 'SCREEN' ? peerStream.screen : peerStream.cameraMic;
    console.log("peer: track: adding track to " + stream, track);
    if (!stream) {
      console.log("peer: track: creating new stream for " + label)
      stream = new MediaStream();
      if (label === 'SCREEN') {
        peerStream.screen = stream;
      } else {
        peerStream.cameraMic = stream;
      }
    }
    stream.addTrack(track);
    return stream;
  }

  removeTrackFromPeerStream(peerStream: PeerStreams, track: MediaStreamTrack) {
    if (peerStream.screen && peerStream.screen.getTrackById(track.id)) {
      peerStream.screen.removeTrack(track);
    } else if (peerStream.cameraMic && peerStream.cameraMic.getTrackById(track.id)) {
      peerStream.cameraMic.removeTrack(track);
    } else if (peerStream.unknownStreams.getTrackById(track.id)) {
      peerStream.unknownStreams.removeTrack(track);
      console.warn("peer: track: removed a stream with unknown affiliation. this may be an early connection issue or a bug");
    } else {
      console.warn("peer: track: could not find track to remove in neither screen nor cameramic", track, peerStream.screen, peerStream.cameraMic);
    }
    if (peerStream.screen && peerStream.screen.getTracks().length == 0) {
      peerStream.screen = undefined;
    }
    if (peerStream.cameraMic && peerStream.cameraMic.getTracks().length == 0) {
      peerStream.cameraMic = undefined;
    }
  }


  /**
   * Stops the given track
   * An error is displayed if the track is not running
   * @param type the type
   */
  public async stopTrack(type: TrackType) {
    console.log("peer: track: deactivating stream " + type)
    this.opening[type] = undefined;
    const stream = this.sharedStreams[type];
    if (!stream) {
      console.warn("peer: track: user tried to stop the track " + type + " although it's already stopped / not yet started")
      this.toastService.create({
        title: 'Cannot deactivate stream',
        message: 'The stream is not active',
        type: ToastType.Error,
      })
      return;
    }
    stream.getTracks().forEach(track => {
      this.onLocalTrackRemove(track, stream);
    });
    this.sharedStreams[type] = undefined;
  }

  /**
   * Stops everything we share, e.g. when leaving a channel or the server
   */
  public async stopAll() {
    this.opening = {};
    for (const type of Object.values(TrackType))
      if (this.sharedStreams[type])
        await this.stopTrack(type);
  }

  private typeToLabel(type: TrackType) {
    return type == 'Screen' ? TrackMetadataMessage.LabelEnum.Screen : TrackMetadataMessage.LabelEnum.Cameramic;
  }

  // to avoid circular referencing of services
  private getPeerConnectionService() {
    return this.injector.get(PeerConnectionService);
  }


}
