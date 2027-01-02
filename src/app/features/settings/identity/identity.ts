import {Component, inject} from '@angular/core';
import {IdentityService} from '@core/identity/identity-service';
import {IdentityWizzard} from './identity-wizzard/identity-wizzard';
import {IdentityEditor} from './identity-editor/identity-editor';
import {SplitPanelDivider} from '@shared/ui/split-panel/split-panel-divider/split-panel-divider';
import {ContextMenuService} from '@shared/popup/context-menu-service';
import {BUTTON_CANCEL, BUTTON_DELETE} from '@shared/popup/dialog/dialog';
import {Identity as Ident} from '@core/identity/identity-service'
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {Setting} from '@shared/ui/setting/setting';
import {SettingGroup} from '@shared/ui/setting/setting-group/setting-group';

@Component({
  selector: 'app-identity',
  imports: [
    IdentityEditor,
    ReactiveFormsModule,
    FormsModule,
    Setting,
    SettingGroup,
  ],
  templateUrl: './identity.html',
  styleUrl: './identity.css'
})
export class Identity {
  protected identityService = inject(IdentityService);
  private contextMenuService = inject(ContextMenuService);
  protected username: string = "";

  createIdentity() {
    this.identityService.create(this.username)
      .then(() => {
        this.username = "";
      });
  }

  protected openIdentityDeleteDialog(identity: Ident) {
    this.contextMenuService.openDialog({
      title: 'Delete your identity?',
      content: 'All groups, ranks and archivements on all servers using the identity ' + identity.username + ' will be inaccessible.',
      buttons: [
        BUTTON_CANCEL,
        BUTTON_DELETE.asCallback(() => this.identityService.delete(identity))
      ]
    })
  }
}
