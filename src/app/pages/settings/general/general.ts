import { Component, inject } from '@angular/core';
import {StorageService} from '../../../services/storage.service';
import {FormsModule} from '@angular/forms';
import {Toggle} from '../../../components/ui/toggle/toggle';

@Component({
  selector: 'app-general',
  imports: [
    FormsModule,
    Toggle
  ],
  templateUrl: './general.html',
  styleUrl: './general.css',
})
export class General {
  protected interfaceStorage = inject(StorageService).interface;
  protected interfaceState = inject(StorageService).interface.state;

  protected setCompactSpacing(mode: boolean){
    this.interfaceStorage.state.compactMode = mode;
    this.interfaceStorage.save();
  }

  protected setLegacyChat(mode: boolean) {
    this.interfaceStorage.state.legacyChat = mode;
    this.interfaceStorage.save();
  }
}
