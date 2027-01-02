import {Component, inject, OnInit} from '@angular/core';
import {StorageService} from '@core/storage/storage-service';
import {LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '@shared/icons';
import {FormsModule} from '@angular/forms';
import {WebSocketService} from '@core/connection/web-socket-service';
import {GameIntegrationRequest} from '@api';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';
import {Setting} from '@shared/ui/setting/setting';

@Component({
  selector: 'app-game-integration',
  imports: [
    FormsModule,
    LucideDynamicIcon,
    SettingGroup,
    Setting
  ],
  templateUrl: './game-integration.html',
  styleUrl: './game-integration.css',
})
export class GameIntegration implements OnInit {

  protected webSocketService = inject(WebSocketService);
  private storageService = inject(StorageService);
  protected readonly Icons = Icons;

  steamId64 = "";
  steamId64Invalid = false;

  ngOnInit(): void {
    const id = this.storageService.gameIntegration.state.steamId64;
    this.steamId64 = id ? id.toString() : "";
  }

  onSteamId64Change(value: string) {
    this.steamId64 = value;
    this.steamId64Invalid = value.trim() !== "" && !this.isValidSteamId64(value);
  }

  isValidSteamId64(value: string | undefined): boolean {
    if (!value)
      return false;

    const steamId = value.trim();
    if (!/^\d{17}$/.test(steamId))
      return false;

    const numericId = BigInt(steamId);
    return numericId >= 76561197960265728n && numericId <= 18446744073709551615n;
  }

  save() {
    this.storageService.gameIntegration.state.steamId64 = this.isValidSteamId64(this.steamId64) ? Number(this.steamId64) : undefined;
    this.storageService.gameIntegration.save();

    const steamId64 = this.storageService.gameIntegration.state.steamId64;
    if (this.webSocketService.connection)
      this.webSocketService.send(this.webSocketService.connection, {
        steamId64: steamId64 ? steamId64 : undefined,
        type: "GameIntegrationRequest"
      } as GameIntegrationRequest)
  }

  protected deleteSteamId() {
    this.steamId64 = '';
    this.save();
  }
}
