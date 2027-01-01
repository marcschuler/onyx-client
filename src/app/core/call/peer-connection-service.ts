import {Injectable, Injector, inject} from '@angular/core';
import {ConnectedClient, PeerConnection, PeerConnectionState, SecurityState} from './peer-connection';
import {Client, ConnectionState, WebSocketServerConnection} from '../connection/web-socket-server-connection';
import {WebSocketService} from '../connection/web-socket-service';
import {ToastService, ToastType} from '../notification/toast-service';
import {
  PeerAnswer,
  PeerAnswerForward,
  PeerCandidate,
  PeerCandidateForward,
  PeerOffer,
  PeerOfferForward,
  TrackMetadataMessage
} from '@api';
import {
  NOTIFICATION_USER_JOINED_CHANNEL,
  NOTIFICATION_USER_LEFT_CHANNEL,
  NotificationService
} from '../notification/notification-service';
import {MediaService} from './media-service';

@Injectable({
  providedIn: 'root'
})
export class PeerConnectionService {
  private injector = inject(Injector);
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);
  private mediaService = inject(MediaService);


  // every client we have a peer connection with (client.peerConnection is set)
  connectedClients: ConnectedClient[] = [];

  private webSocketService!: WebSocketService;

  constructor() {
    setTimeout(() => {
      this.webSocketService = this.injector.get(WebSocketService);
      this.webSocketService.addHandler(PeerOfferForward.TypeEnum.PeerOfferForward, (e, c) => this.onPeerOfferForward(e as PeerOfferForward, c))
      this.webSocketService.addHandler(PeerAnswerForward.TypeEnum.PeerAnswerForward, (e, c) => this.onPeerAnswerForward(e as PeerAnswerForward, c))
      this.webSocketService.addHandler(PeerCandidateForward.TypeEnum.PeerCandidateForward, (e) => this.onPeerCandidateForward(e as PeerCandidateForward))
    }, 50);

    setInterval(() => {
      this.pollAudioLevels();
    }, 250)
  }


  /**
   * Updates the connection by adding or removing clients based
   * on if the clients are in our channel - if we are in a channel anyway.
   * TODO is not really reactive yet, instead checks everything and creates list of whom to add or remove
   */
  public updatePeerConnections() {
    if (!this.webSocketService.connection //no connection (anymore)
      || this.webSocketService.connection.state !== ConnectionState.CONNECTED) { //not in connected state
      console.log("peer: removing all connections because we are not connected to any server")
      this.disconnectAll();
      return;
    }

    const connection = this.webSocketService.connection;
    const myChannel = connection.me?.channel;
    if (myChannel === undefined) {
      if (this.connectedClients.length > 0)
        console.log("peer: removing all connections because we are not in a channel")
      this.disconnectAll();
      return;
    }

    const clientsInChannel = new Set((connection.channel(myChannel)?.clients ?? [])
      .filter(c => c.id !== connection.identity.id) //remove me
    );

    const clientsInChannelThatShouldConnect = [...clientsInChannel].filter(client => client.peerConnection === undefined);
    const clientsConnectedThatAreNotInChannel = this.connectedClients.filter(client => !clientsInChannel.has(client));

    if (clientsConnectedThatAreNotInChannel.length > 0) {
      console.log("peer: disconnecting from " + JSON.stringify(clientsConnectedThatAreNotInChannel.map(c => c.details.username)))
      clientsConnectedThatAreNotInChannel.forEach(client => this.disconnect(client));
    }

    if (clientsInChannelThatShouldConnect.length > 0) {
      console.log("peer: connecting to " + JSON.stringify(clientsInChannelThatShouldConnect.map(c => c.details.username)))
      clientsInChannelThatShouldConnect.forEach(client => this.connectToPeer(client));
    }
  }


  /**
   * Connect to a peer given it's client data
   * @param client the client to connect to
   */
  public async connectToPeer(client: Client): Promise<ConnectedClient> {
    console.log("peer: connecting to " + client.details.username)
    const iceServers = this.webSocketService.connection?.config.iceServers;
    const config: RTCConfiguration = {
      //  iceCandidatePoolSize: 15,
      //   bundlePolicy: 'max-bundle',
      //   rtcpMuxPolicy: 'require',
      iceServers: iceServers as RTCIceServer[],
    };
    if (iceServers && iceServers.length < 2)
      console.warn("Got less than two ice servers (" + iceServers.length + "), this may be a problem")
    const pc: RTCPeerConnection = new RTCPeerConnection(config);
    const peer: PeerConnection = {
      connection: pc,
      state: PeerConnectionState.WaitingForOffer,
      securityState: SecurityState.UNTESTED,
      streams: {
        unknownStreams: new MediaStream(),
        talking: false
      },
      dataStream: {
        messageQueue: []
      },
      trackLabels: new Map(),
      makingOffer: false,
      answering: false,
      negotiationPending: false
    }
    const connectedClient: ConnectedClient = Object.assign(client, {peerConnection: peer});
    this.connectedClients.push(connectedClient);

    if (this.shouldConnectAsNicePeer(client)) {
      peer.dataStream.channel = pc.createDataChannel(DATACHANNEL)
      this.initDataChannel(peer, peer.dataStream.channel!);
    }

    // the only place offers are created: new data channel, added/removed tracks and restartIce() all end up here
    pc.onnegotiationneeded = () => {
      console.log("peer: connection needs renegotiating");
      this.negotiate(connectedClient);
    }
    // trickle ice: offers and answers are sent without waiting, every candidate follows as soon as it is found
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        console.log("peer: ice: sending ice data");
        this.webSocketService.send(this.webSocketService.connection!, {
          clientTo: client.id,
          type: PeerCandidate.TypeEnum.PeerCandidate,
          candidate: event.candidate.toJSON(),
        } as PeerCandidate);
      }
    };
    // iceConnectionState can stay 'disconnected' forever, only connectionState reliably reaches 'failed'
    pc.onconnectionstatechange = () => {
      console.log("peer: connection state has changed to " + pc.connectionState)
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        console.log("peer: ice: restarting ice")
        pc.restartIce();
      }
    }

    pc.ondatachannel = (event) => {
      console.log("peer: data: received datachannel from peer");
      this.initDataChannel(peer, event.channel);
    }

    pc.onsignalingstatechange = () => {
      console.log("peer: state: " + client.details.username + " changed to " + pc.signalingState);
      switch (pc.signalingState) {
        case "closed":
          peer.state = PeerConnectionState.Closed;
          break;
        case "have-local-offer":
          peer.state = PeerConnectionState.Offered;
          break;
        case "have-local-pranswer":
          peer.state = PeerConnectionState.Answered;
          break;
        case "have-remote-offer":
          peer.state = PeerConnectionState.Offered
          break;
        case "have-remote-pranswer":
          break;
        case "stable":
          peer.state = PeerConnectionState.Connected;
          //in case of a stream delete a new stable channel
          this.sendTranceiverMid(peer);
          this.addAllExistingTracksToPeer(connectedClient);
          this.removeStoppedTracks(peer);
          break;
      }
    }

    pc.ontrack = event => {
      if (event.streams.length != 1) //can this ever happen?
        console.warn("peer: Expected 1 stream, got " + event.streams.length + ". using the first one")
      this.onPeerTrackAdded(connectedClient, event.track, event.transceiver);
    }
    // no explicit negotiation here: as the nice peer the data channel triggers onnegotiationneeded,
    // otherwise we wait for the offer of the other peer
    console.log("peer: setup clear, " + (this.shouldConnectAsNicePeer(client) ? "offering" : "waiting for offer"));

    this.notificationService.notify(NOTIFICATION_USER_JOINED_CHANNEL);
    return connectedClient;
  }

  /**
   * Disconnect from all peers.
   * Iterates over a copy because disconnect() removes the client from this.connectedClients
   */
  private disconnectAll() {
    [...this.connectedClients].forEach(c => this.disconnect(c));
  }

  /**
   * Disconnect from a peer. Removes the peer connection from the client
   * @param client the client to disconnect from
   */
  public disconnect(client: ConnectedClient) {
    console.log("peer: disconnecting peer " + client.details.username)
    const peer = client.peerConnection;
    this.connectedClients.splice(this.connectedClients.indexOf(client), 1);
    (client as Client).peerConnection = undefined;
    const state = peer.connection.connectionState;
    if (state == "closed" || state == "disconnected" || state == "failed")
      console.warn("peer: connecting is already in state " + state);
    peer.connection.close();
    this.notificationService.notify(NOTIFICATION_USER_LEFT_CHANNEL);
  }

  private onPeerTrackAdded(client: ConnectedClient, track: MediaStreamTrack, transceiver: RTCRtpTransceiver) {
    console.log("peer: track: received a new unknown track: " + track.id + " - " + track.kind + " - " + track.label);
    client.peerConnection.streams.unknownStreams.addTrack(track)
    this.applyTrackLabel(client.peerConnection, transceiver);
    track.onended = () => {
      console.log("peer: track: track has ended")
      this.onPeerTrackRemoved(client, track);
    }
    track.onmute = () => {
      console.log("peer: track: track has been muted")
      this.onPeerTrackRemoved(client, track);
    }
    track.onunmute = () => {
      console.log("peer: track: track has been unmuted")
      this.onPeerTrackAdded(client, track, transceiver);
    }

  }

  private onPeerTrackRemoved(client: ConnectedClient, track: MediaStreamTrack) {
    console.log("peer: track: removing track " + track.label + " from peer " + client.details.username)
    this.mediaService.removeTrackFromPeerStream(client.peerConnection.streams, track);
  }


  /**
   * As only one peer should connect to the other and not
   * both at the same time, the one with the higher ID
   * is responsible for connecting, the other passively receives the first message
   * @param client the other client
   */
  public shouldConnectAsNicePeer(client: Client): boolean {
    if (!this.webSocketService.connection) {
      console.warn("peer: cannot compare peer niceness - no connection")
      return false;
    }
    return client.id > this.webSocketService.connection.identity.id;
  }


  /**
   * adds all tracks to a peer.
   * should be called when connecting to a new peer to send all existing tracks.
   * when a track already exists on that peer it is ignored
   * @param client the client
   * @private
   */
  private addAllExistingTracksToPeer(client: ConnectedClient) {
    const peer = client.peerConnection;
    let addedTrack = 0;
    if (this.mediaService.localStream.screen)
      this.mediaService.localStream.screen.getTracks().forEach(track => {
        if (peer.connection.getSenders().filter(s => s.track == track).length > 0) {
          return;
        }
        peer.connection.addTrack(track, this.mediaService.localStream.screen!);
        addedTrack++;
      })
    if (this.mediaService.localStream.cameraMic)
      this.mediaService.localStream.cameraMic.getTracks().forEach(track => {
        if (peer.connection.getSenders().filter(s => s.track == track).length > 0) {
          return;
        }
        peer.connection.addTrack(track, this.mediaService.localStream.cameraMic!);
        addedTrack++;
      })

    if (addedTrack > 0) {
      // addTrack triggers onnegotiationneeded
      console.log("peer: track: added " + addedTrack + " track(s) to peer " + client.details.username)
    }
  }

  /**
   * Adds a new track to all peers
   * @param track the track
   * @param stream the stream element
   * @param label the label the client should get
   * @private
   */
  public addTrackToPeers(track: MediaStreamTrack, stream: MediaStream, label: TrackMetadataMessage.LabelEnum) {
    this.connectedClients.forEach(client => {
      try {
        console.log("peer: user " + client.details.username + " gets new track", track)
        client.peerConnection.connection.addTrack(track, stream); // triggers onnegotiationneeded
      } catch (e) {
        console.log("peer: could not add track to peer", e)
      }
    });
  }


  /**
   * removes an (!!not stopped!!) track from all peers
   * @param track the track to remove
   */
  removeTrackFromPeers(track: MediaStreamTrack) {
    this.connectedClients.forEach(client => {
      const peer = client.peerConnection;
      console.log("peer: (" + client.details.username + ") removing from track")
      const sender = peer.connection.getSenders().filter(s => s.track && s.track.id == track.id);
      if (sender.length !== 1) {
        console.warn("peer: update: found " + sender.length + " sender matching track, using first", peer.connection.getSenders())
      }
      // both trigger onnegotiationneeded. A stopped transceiver frees its place in the SDP for the next track,
      // otherwise the SDP grows every time a track is switched off and on
      const transceiver = peer.connection.getTransceivers().find(t => t.sender === sender[0])!;
      if (transceiver.currentDirection === 'sendrecv') // the peer sends on it too, stopping would end their track
        peer.connection.removeTrack(sender[0]);
      else
        transceiver.stop();
    });
  }

  /**
   * Removes the tracks the peer has stopped sending.
   * Needed when we send on the same transceiver: the track doesn't end then, and 'mute' doesn't always fire
   */
  private removeStoppedTracks(peer: PeerConnection) {
    const {screen, cameraMic, unknownStreams} = peer.streams;
    peer.connection.getTransceivers()
      .filter(t => t.currentDirection === 'sendonly' || t.currentDirection === 'inactive')
      .map(t => t.receiver.track)
      .filter(track => [screen, cameraMic, unknownStreams].some(stream => stream?.getTrackById(track.id)))
      .forEach(track => this.mediaService.removeTrackFromPeerStream(peer.streams, track));
  }

  private sendTranceiverMid(peer: PeerConnection) {
    peer.connection.getTransceivers().forEach(transceiver => {
      const track = transceiver.sender.track;
      if (!track)
        return;
      let label: TrackMetadataMessage.LabelEnum | undefined;
      const localStreams = this.mediaService.localStream;
      if (localStreams.screen && localStreams.screen.getTrackById(track.id)) {
        label = 'SCREEN';
      }
      if (localStreams.cameraMic && localStreams.cameraMic.getTrackById(track.id)) {
        label = 'CAMERAMIC'
      }
      const mid = transceiver.mid;
      if (!label || mid == null) {
        console.warn("no label for track",
          label, track, transceiver, transceiver.mid,
          peer.streams.screen?.getTracks(), peer.streams.cameraMic?.getTracks(), peer.streams.unknownStreams.getTracks(),
          this.mediaService.localStream.screen?.getTracks(), this.mediaService.localStream.cameraMic?.getTracks(), this.mediaService.localStream.unknownStreams.getTracks())
        return;
      }
      console.log("peer: data: sending transceiver mid " + transceiver!.mid + " for " + label)
      this.sendToPeer(peer, {
        mid: mid,
        type: "TrackMetadataMessage",
        label: label,
      } as TrackMetadataMessage)
    })
  }

  private pollAudioLevels() {
    this.connectedClients.forEach(client => {
      const peer = client.peerConnection;
      peer.streams.talking = false;
      const stream = peer.streams.cameraMic;
      if (!stream)
        return;
      if (stream.getAudioTracks().length == 0)
        return;
      const track = stream.getAudioTracks()[0];
      peer.connection.getStats(track).then(stats => {
        stats.forEach(stat => {
          if (stat.type === 'inbound-rtp' && stat.kind === 'audio') {
            const level = (stat as unknown as RTCInboundRtpStreamStats).audioLevel;
            peer.streams.talking = level !== undefined && level >= AUDIO_SPEAKING_LEVEL;
          }
        })

      })
    })
  }


  /*
      Peer Offers + Answers messages
   */
  /**
   * Sends an offer to the peer. Only called from onnegotiationneeded, so the browser decides
   * when negotiation is needed (new data channel, added/removed track, restartIce()).
   * @param client the client to negotiate with
   */
  private async negotiate(client: ConnectedClient) {
    const peer = client.peerConnection;
    const pc = peer.connection;
    // while answering, the signaling state can already be 'stable' although the answer is not sent yet
    if (peer.makingOffer || peer.answering || pc.signalingState !== 'stable') {
      console.log("peer: negotiate: negotiation already in progress (" + pc.signalingState
        + (peer.answering ? ", answering" : "") + "), postponing");
      peer.negotiationPending = true; // picked up after the answer is sent / the answer is received
      return;
    }
    try {
      peer.makingOffer = true;
      peer.negotiationPending = false; // this offer covers all changes made so far
      await pc.setLocalDescription(); // implicit createOffer()
      console.log("peer: negotiate: offer sending");
      this.webSocketService.send(this.webSocketService.connection!, {
        clientTo: client.id,
        type: PeerOffer.TypeEnum.PeerOffer,
        offer: pc.localDescription!.toJSON(),
      } as PeerOffer);
      peer.state = PeerConnectionState.Offered;
    } catch (e) {
      console.error("peer: negotiate: could not create offer", e);
      peer.state = PeerConnectionState.Error;
    } finally {
      peer.makingOffer = false;
    }
  }

  /**
   * Answers an offer of a peer.
   * On an offer collision ("perfect negotiation") the polite peer (the one that does not initiate
   * the connection) rolls back its own offer, the impolite peer ignores the incoming offer.
   */
  private async onPeerOfferForward(e: PeerOfferForward, c: WebSocketServerConnection) {
    console.log("peer: negotiate: peer wants to connect")
    const client = this.connectedClients.find(c => c.id == e.clientFrom);
    if (client == undefined) {
      console.warn("peer: negotiate: could not find client " + e.clientFrom + ". This is either bad concurrency or we don't know the client. known clients are " + JSON.stringify(c.clients))
      return;
    }
    const peer = client.peerConnection;
    const pc = peer.connection;
    const polite = !this.shouldConnectAsNicePeer(client);
    const collision = peer.makingOffer || peer.answering || pc.signalingState !== 'stable';
    if (collision && !polite) {
      console.log("peer: negotiate: ignoring colliding offer (we are impolite)");
      return;
    }
    try {
      peer.answering = true;
      peer.state = PeerConnectionState.Answered;
      await pc.setRemoteDescription(e.offer as RTCSessionDescriptionInit); // rolls back our own offer if needed
      await pc.setLocalDescription(); // implicit createAnswer()
      console.log("peer: negotiate: offer received -> answer sending");
      this.webSocketService.send(c, {
        answer: pc.localDescription!.toJSON(),
        type: PeerAnswer.TypeEnum.PeerAnswer,
        clientTo: client.id
      } as PeerAnswer)
      this.sendTranceiverMid(peer);
    } catch (err) {
      console.error("peer: negotiate: could not answer offer", err);
      peer.state = PeerConnectionState.Error;
    } finally {
      peer.answering = false;
    }
    this.runPendingNegotiation(client);
  }

  /**
   * Runs a negotiation that was postponed because another one was in progress
   */
  private runPendingNegotiation(client: ConnectedClient) {
    const peer = client.peerConnection;
    if (peer.negotiationPending && peer.connection.signalingState === 'stable') {
      console.log("peer: negotiate: running postponed negotiation");
      this.negotiate(client);
    }
  }

  private async onPeerAnswerForward(e: PeerAnswerForward, c: WebSocketServerConnection) {
    console.log("peer: negotiate: peer did send answer")
    const client = this.connectedClients.find(c => c.id == e.clientFrom);
    if (client == undefined) {
      console.warn("peer: negotiate: could not find client " + e.clientFrom + ". This is either bad concurrency or we don't know the client")
      return;
    }
    const peer = client.peerConnection;
    if (peer.connection.signalingState !== 'have-local-offer') {
      // e.g. an answer to an offer we rolled back because of an offer collision
      console.log("peer: negotiate: ignoring answer in state " + peer.connection.signalingState);
      return;
    }
    if ((e.answer as RTCSessionDescriptionInit)?.type !== 'answer') {
      console.error("peer: negotiate: received answer message without an answer description, ignoring", e.answer);
      return;
    }
    try {
      await peer.connection.setRemoteDescription(e.answer as any);
      this.sendTranceiverMid(peer);
    } catch (e: any) {
      this.toastService.create({
        title: "No connection to " + client.details.username,
        message: "Could not receive data stream from client: " + JSON.stringify(e),
        type: ToastType.Error
      })
      console.error("Could not answer forward")
      console.error(e);
      peer.state = PeerConnectionState.Error;
      return;
    }
    peer.state = PeerConnectionState.Connected;
    console.log("peer: negotiate: offer send -> answer received -> connected");
    this.runPendingNegotiation(client);
  }

  private onPeerCandidateForward(e: PeerCandidateForward) {
    const client = this.connectedClients.find(c => c.id == e.clientFrom);
    client?.peerConnection.connection.addIceCandidate(e.candidate as RTCIceCandidateInit)
      .catch(err => console.log("peer: ice: ignoring candidate", err)); // e.g. it belongs to an offer we ignored
  }

  /*
   * DATA
   */

  private initDataChannel(peer: PeerConnection, channel: RTCDataChannel) {
    console.log("peer: data: channel is initialised (but not open!) with  label " + channel.label + "(" + channel.id + ")");
    if (peer.dataStream.channel && peer.dataStream.channel !== channel) {
      console.warn("A datachannel already exists");
    }
    peer.dataStream.channel = channel;
    channel.onmessage = (message) => {
      console.log("peer: data: received message: ", message)
      const messageData = JSON.parse(message.data);
      switch (messageData.type) {
        case TrackMetadataMessage.TypeEnum.TrackMetadataMessage:
          this.onTrackMetadataMessage(peer, messageData);
          break;
        default:
          console.error("peer: data: No listener for message", message)
          break;
      }
    }
    channel.onopen = () => {
      const queued = peer.dataStream.messageQueue.splice(0); // take all, then send
      console.log("peer: data: channel is open. " + queued.length + " messages in queue.")
      queued.forEach(message => this.sendToPeer(peer, message));
    }
    channel.onerror = (e) => {
      console.warn("peer: data: channel closed", e)
    }
    //TODO onClose, on.... events
    //TODO send authchallengerequest with owns key id
    //TODO receive authchallengerequest from other, valide key id
    //TODO send fulfilled authchallengerequest
  }

  private sendToPeer(peer: PeerConnection, message: any) {
    if (peer.dataStream.channel === undefined || peer.dataStream.channel.readyState !== 'open') {
      console.log("peer: data: adding message to queue because channel state is " +
        (peer.dataStream.channel ? peer.dataStream.channel.readyState : 'not-available'))
      peer.dataStream.messageQueue.push(message);
      return;
    }
    console.log("peer: data: sending ", message)
    peer.dataStream.channel.send(JSON.stringify(message));
  }

  private onTrackMetadataMessage(peer: PeerConnection, message: TrackMetadataMessage) {
    console.log("peer: data: mid " + message.mid + " is " + message.label);
    peer.trackLabels.set(message.mid, message.label);
    const transceiver = peer.connection.getTransceivers().find(t => t.mid == message.mid);
    if (transceiver)
      this.applyTrackLabel(peer, transceiver);
    if (peer.streams.unknownStreams.getTracks().length > 0) {
      console.log("peer:data: there are still unknown tracks for this peer", peer.streams.unknownStreams.getTracks())
    }
  }

  /**
   * Moves a track from the unknown streams to the stream it belongs to.
   * The label (data channel) and the track (server) can arrive in any order, so this is called for both.
   */
  private applyTrackLabel(peer: PeerConnection, transceiver: RTCRtpTransceiver) {
    const label = peer.trackLabels.get(transceiver.mid!);
    const track = transceiver.receiver.track;
    if (!label || !peer.streams.unknownStreams.getTrackById(track.id))
      return;
    const target = label === 'SCREEN' ? peer.streams.screen : peer.streams.cameraMic;
    if (!target?.getTrackById(track.id))
      this.mediaService.addTrackForPeerStream(peer.streams, track, label);
    peer.streams.unknownStreams.removeTrack(track);
  }
}

export const DATACHANNEL = "data-control";
const AUDIO_SPEAKING_LEVEL = .025;
