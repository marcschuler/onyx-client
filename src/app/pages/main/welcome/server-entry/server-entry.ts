import {Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output} from '@angular/core';
import {NgClass} from '@angular/common';
import {LucideDynamicIcon, LucideServerOff} from "@lucide/angular";
import {Icons} from '../../../../icons';
import {PreviewImage} from "../../../../components/ui/preview-image/preview-image";
import {Spinner} from "../../../../components/ui/spinner/spinner";
import {ServerDetails, ServerLoaderService} from '../../../../services/server-loader-service';
import {RestService} from '../../../../services/rest/rest-service';
import {ServerDTO} from '../../../../../api/onyx-server';

@Component({
  selector: 'app-server-entry',
  imports: [
    LucideDynamicIcon,
    LucideServerOff,
    NgClass,
    PreviewImage,
    Spinner
  ],
  templateUrl: './server-entry.html',
  styleUrl: './server-entry.css',
})
export class ServerEntry implements OnInit, OnDestroy {

  protected serverLoaderService = inject(ServerLoaderService);
  private restService = inject(RestService);

  @Input() server!: ServerDetails;
  /** we are connected to this server */
  @Input() connected = false;
  /** the server we are connecting to right now */
  @Input() selectedServer: ServerDetails | undefined;
  /** false: only the icon is visible */
  @Input() full: boolean = true;
  @Output() onSelection = new EventEmitter<ServerJoinDetails>();

  state: ServerInfoState = ServerInfoState.CONNECTING;
  success: ServerDTO | undefined;
  error: string | undefined;

  private interval!: number;

  ngOnInit(): void {
    this.updateDetails();
    this.interval = window.setInterval(() => this.updateDetails(), 8_000);
  }

  ngOnDestroy(): void {
    clearInterval(this.interval);
  }

  protected connect() {
    if (this.selectedServer)
      return;
    this.onSelection.emit({
      detail: this.server,
      serverPassword: this.success ? this.success.settings.password : undefined
    });
  }

  updateDetails() {
    this.serverLoaderService.serverDetails(this.server)
      .then(serverDetail => {
        if (serverDetail.length != 1) {
          console.error("Received unexpected server length", serverDetail);
        }
        this.state = ServerInfoState.SUCCESS;
        this.error = undefined;
        // a new object would reload the icon, as its URL contains the access token
        if (this.toComparable(this.success) !== this.toComparable(serverDetail[0]))
          this.success = serverDetail[0];
      })
      .catch(error => {
        this.state = ServerInfoState.ERROR;
        this.success = undefined;
        this.error = this.restService.buildErrorMessage(error)
      })
  }

  /** JSON without the file tokens, the server signs new ones for every request */
  private toComparable(server: ServerDTO | undefined) {
    return JSON.stringify(server, (key, value) => key === 'accessJwt' ? undefined : value);
  }

  protected readonly Icons = Icons;
  protected readonly ServerInfoState = ServerInfoState;
}

export enum ServerInfoState {
  CONNECTING,
  SUCCESS,
  ERROR
}

export interface ServerJoinDetails {
  detail: ServerDetails;
  serverPassword: boolean | undefined;
}
