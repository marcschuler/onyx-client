import { Component, inject } from '@angular/core';
import {StorageService} from '@core/storage/storage-service';
import {FormsModule} from '@angular/forms';
import {Toggle} from '@shared/ui/toggle/toggle';
import {Setting} from "@shared/ui/setting/setting";
import {SettingGroup} from "@shared/ui/setting/setting-group/setting-group";

@Component({
  selector: 'app-general',
    imports: [
        FormsModule,
        Toggle,
        Setting,
        SettingGroup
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
