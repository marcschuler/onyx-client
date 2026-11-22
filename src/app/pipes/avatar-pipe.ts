import {Pipe, PipeTransform} from '@angular/core';
import {WebSocketServerConnection} from '../services/websocket/WebSocketServerConnection';
import {generateIdenteapot} from '@teapotlabs/identeapots';
import {FileDTO, PreviewFormat} from '../../api/onyx-server';

@Pipe({
  name: 'storageFileURL',
})
export class StorageFileURLPipe implements PipeTransform {

  transform(file: string | FileDTO | undefined, connection: WebSocketServerConnection | undefined, basePath: string | undefined = undefined, format: PreviewFormat | undefined = undefined): string | any {
    if (file == undefined) {
      console.error("storageFileURLPipe: fileId is undefined")
      return;
    }
    const id = typeof file === 'string' ? file : file?.id;
    const query = typeof file === 'string' ? undefined : ('?token=' + file!.accessJwt!);
    const path = connection ? connection.rest.basePath : basePath;
    if (path == undefined) {
      throw new Error("Neither connection nor basepath is set")
    }

    if (format) {
      return path + "/v0/storage/" + id + "/preview/" + format + (query ? query : '');
    }
    return path + "/v0/storage/" + id + "/download" + (query ? query : '');
  }

}
