import {EnvironmentProviders, Injectable, inject, provideAppInitializer} from '@angular/core';
import {HttpClient, HttpErrorResponse} from '@angular/common/http';
import {RestConfiguration} from '../websocket/WebSocketServerConnection';
import {
  ChannelControllerService,
  ChatControllerService,
  Configuration, GroupControllerService, InviteControllerService, PermissionControllerService, SectionControllerService,
  ServerControllerService, StorageControllerService, UserControllerService
} from '../../../api/onyx-server';
import {ToastService, ToastType} from '../ui/toast-service';
import {config} from 'rxjs';
import {PermissionDTO} from '../../../api/onyx-server/model/permissionDTO';
import PermissionsEnum = PermissionDTO.PermissionsEnum;

@Injectable({
  providedIn: 'root'
})
export class RestService {
  private http = inject(HttpClient);
  private toastService = inject(ToastService);


  // Error status code as emoji, inspired (or copied) from https://mastodon.social/@SusanPotter/109396561230136241
  statusCodeEmojis: string[] = [];

  constructor() {
    this.statusCodeEmojis[0] = "🌏";
    this.statusCodeEmojis[400] = "👎";
    this.statusCodeEmojis[401] = "🔐";
    this.statusCodeEmojis[402] = "💳️";
    this.statusCodeEmojis[403] = "⛔️";
    this.statusCodeEmojis[404] = "🔐";
    this.statusCodeEmojis[410] = "🪦";
    this.statusCodeEmojis[418] = "🫖"; // very important, do not delete
    this.statusCodeEmojis[451] = "🔥";
    this.statusCodeEmojis[500] = "😱";
    this.statusCodeEmojis[501] = "😈";
    this.statusCodeEmojis[502] = "🖕";
    this.statusCodeEmojis[503] = "☠️";
    this.statusCodeEmojis[504] = "⌛️💀️";
  }

  public createRestConfig(basePath: string, jwt: string | undefined): RestConfiguration {
    //TODO add jwt token
    const config = jwt ? new Configuration({
      credentials: {
        "jwt-auth": jwt
      }
    }) : new Configuration();
    return {
      jwt: jwt,
      basePath: basePath,
      serverController: new ServerControllerService(this.http, basePath, config),
      chatController: new ChatControllerService(this.http, basePath, config),
      channelController: new ChannelControllerService(this.http, basePath, config),
      sectionController: new SectionControllerService(this.http, basePath, config),
      userController: new UserControllerService(this.http, basePath, config),
      groupController: new GroupControllerService(this.http, basePath, config),
      storageController: new StorageControllerService(this.http, basePath, config),
      inviteController: new InviteControllerService(this.http, basePath, config),
      permissionController: new PermissionControllerService(this.http, basePath, config)
    }
  }

  public updateRestConfig(restConfiguration: RestConfiguration, jwt: string | undefined): RestConfiguration {
    return this.createRestConfig(restConfiguration.serverController.configuration.basePath!, jwt)
  }

  public handleError(error: HttpErrorResponse) {
    console.error("HTTP server returned an error", JSON.stringify(error))

    this.toastService.create({
      title: this.buildErrorTitle(error),
      type: ToastType.Error,
      message: this.buildErrorMessage(error)
    })
  }

  public buildErrorTitle(error: HttpErrorResponse): string {
    let title = error.status + " " + error.statusText
    if (error.error && error.error.title) {
      title = error.error.title;
    }
    if (error.status === 0) {
      title = "No Connection"
    }
    const emoji: string | undefined = this.statusCodeEmojis[error.status];
    if (emoji)
      title = emoji + " " + title
    return title;
  }

  public buildErrorMessage(error: HttpErrorResponse): string {
    if (error.status == 0 || error.status == undefined) {
      return "Server unreachable";
    }
    return error.error.detail || error.error.title || JSON.stringify(error.error);
  }

}

/**
 * Default handler for failed REST requests: any HttpErrorResponse that reaches a
 * subscriber WITHOUT an error callback is shown as a toast via RestService.handleError.
 *
 * To handle an error yourself, just pass an error callback (or use catchError) —
 * RxJS then considers the error handled and this default is skipped:
 *   .subscribe(value => ...)                          // default toast on error
 *   .subscribe({next: value => ..., error: e => ...}) // your handler only
 */
export function provideDefaultRestErrorHandler(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const restService = inject(RestService);
    config.onUnhandledError = (error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        restService.handleError(error);
        return;
      }
      // Not an HTTP error: keep RxJS' default behaviour (rethrow -> Angular ErrorHandler)
      throw error;
    };
  });
}
