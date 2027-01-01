import {Component, Input, OnInit} from '@angular/core';
import {FileDTO} from '@api';
import {fileMimetypeToIcon, FileType, mimeTypeToFileType} from '@shared/mimetype-icons';
import {StorageFileURLPipe} from '@shared/pipes/avatar-pipe';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {PreviewImage} from '@shared/ui/preview-image/preview-image';
import {JsonPipe} from '@angular/common';

@Component({
  selector: 'app-file-preview',
  imports: [
    StorageFileURLPipe,
    PreviewImage,
    JsonPipe
  ],
  templateUrl: './file-preview.html',
  styleUrl: './file-preview.css',
})
export class FilePreview implements OnInit {


  @Input() file!: FileDTO;
  @Input() connection!: WebSocketServerConnection;

  fileType?: FileType;

  ngOnInit(): void {
    this.fileType = mimeTypeToFileType(this.file.contentType);
  }

  protected readonly FileType = FileType;
  protected readonly fileMimetypeToIcon = fileMimetypeToIcon;
}
