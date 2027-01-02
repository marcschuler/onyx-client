import { Component, Input, inject } from '@angular/core';
import {LucideBug, LucideFingerprintPattern, LucideScale, LucideSettings} from "@lucide/angular";
import {Icons} from '@shared/icons';
import {FormsModule} from '@angular/forms';
import {Identity} from './identity/identity';
import {Debug} from './debug/debug';
import {Contributors} from './contributors/contributors';
import {SplitPanel} from '@shared/ui/split-panel/split-panel';
import {General} from './general/general';
import {SplitPanelBar} from '@shared/ui/split-panel/split-panel-bar/split-panel-bar';
import {SplitPanelButton} from '@shared/ui/split-panel/split-panel-button/split-panel-button';
import {SplitPanelSelector} from '@shared/ui/split-panel/split-panel-selector';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {ServerUser} from './server-user/server-user';
import {SplitPanelDivider} from '@shared/ui/split-panel/split-panel-divider/split-panel-divider';
import {ServerLoaderService} from '@core/connection/server-loader-service';
import {ServerEditor} from './server-editor/server-editor';
import {GameIntegration} from './game-integration/game-integration';
import {SingletonPopup} from '@shared/popup/singleton-popup';
import {SplitPanelHeader} from '@shared/ui/split-panel/split-panel-header/split-panel-header';

@SingletonPopup()
@Component({
  selector: 'app-settings',
  imports: [
    FormsModule,
    Identity,
    Debug,
    Contributors,
    SplitPanelSelector,
    General,
    SplitPanelBar,
    SplitPanelButton,
    SplitPanelSelector,
    SplitPanelSelector,
    SplitPanel,
    ServerUser,
    SplitPanelDivider,
    ServerEditor,
    GameIntegration,
    SplitPanelHeader
  ],
  templateUrl: './settings.html',
  styleUrl: './settings.css'
})
export class Settings {
  protected serverLoaderService = inject(ServerLoaderService);

  @Input() default?: string;
  @Input() connection?: WebSocketServerConnection;


  protected readonly Icons = Icons;
  protected readonly LucideSettings = LucideSettings;
  protected readonly LucideFingerprintPattern = LucideFingerprintPattern;
  protected readonly LucideScale = LucideScale;
  protected readonly LucideBug = LucideBug;
}
