export function getMediaTracker(){
  return new BrowserMediaTracker();
}

export interface MediaTracker {
  /**
   * @param type the track type
   * @param deviceId the microphone or camera to use, null for the default device
   */
  openTrack(type: TrackType, deviceId: string | null): Promise<MediaStream>;
}

export class BrowserMediaTracker implements MediaTracker {
  async openTrack(type: TrackType, deviceId: string | null): Promise<MediaStream> {
    // "exact" is needed: Chromium ignores a deviceId that is only a preference
    const device = deviceId ? {deviceId: {exact: deviceId}} : true;
    try {
      switch (type) {
        case TrackType.Microphone:
          return await navigator.mediaDevices.getUserMedia({audio: device})
        case TrackType.Camera:
          return await navigator.mediaDevices.getUserMedia({video: device})
        case TrackType.Screen:
          return await navigator.mediaDevices.getDisplayMedia({video: true})
      }
    } catch (e: any) {
      if (e.name !== 'OverconstrainedError')
        throw e;
      console.log("peer: selected device doesn't exist, using the default one");
      return this.openTrack(type, null);
    }
  }
}

// The three track types
export enum TrackType {
  Microphone = "Microphone",
  Camera = "Camera",
  Screen = "Screen"
}

/** Track types with a selectable device. Screens are chosen again every time */
export type DeviceTrackType = TrackType.Microphone | TrackType.Camera;
