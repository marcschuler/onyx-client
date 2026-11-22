import {Component, computed, inject, Input, OnInit, signal} from '@angular/core';
import {ChannelDTO, GroupDTO, PermissionOverwriteDTO, SectionDTO} from '../../../../../../api/onyx-server';
import {WebSocketServerConnection} from '../../../../../services/websocket/WebSocketServerConnection';
import {Chip} from '../../../../../components/ui/chip/chip';
import {
  LucideHash,
  LucideHexagon,
  LucideIdCardLanyard,
  LucidePencil,
  LucidePlus,
  LucideServer,
  LucideTrash2,
  LucideUserRound
} from '@lucide/angular';
import {ItemFromIdPipe} from '../../../../../pipes/item-from-id-pipe';
import {MultiSelect} from '../../../../../components/ui/multi-select/multi-select';
import {SelectItem} from '../../../../../components/ui/multi-select/select-item/select-item';
import {ContextMenuService} from '../../../../../services/ui/context-menu-service';
import {PermissionOverwriteEditor} from './permission-overwrite-editor/permission-overwrite-editor';

@Component({
  selector: 'app-permission-overwrite-panel',
  imports: [
    Chip,
    LucideIdCardLanyard,
    LucideUserRound,
    LucideHexagon,
    LucideHash,
    ItemFromIdPipe,
    LucideServer,
    LucidePencil,
    LucideTrash2,
    LucidePlus,
    MultiSelect,
    SelectItem
  ],
  templateUrl: './permission-overwrite-panel.html',
  styleUrl: './permission-overwrite-panel.css',
})
export class PermissionOverwritePanel implements OnInit{
  private contextMenuService = inject(ContextMenuService);

  @Input() connection!: WebSocketServerConnection;

  /** fixed section or channel; when set, the scope filter is locked to it */
  @Input() set scope(scope: ChannelDTO | SectionDTO) {
    this.scopeLocked = true;
    this.scopeFilter.set(scope.id);
  }

  protected scopeLocked = false;

  permissions = signal<PermissionOverwriteDTO[] | undefined>(undefined);

  groups: GroupDTO[] | undefined;
  tags: any[] | undefined;

  /** id of a section or channel; null = show all */
  scopeFilter = signal<string | null>(null);

  /** id of a group; null = show all */
  subjectFilter = signal<string | null>(null);

  permissionsFiltered = computed(() => {
    const permissions = this.permissions();
    const scope = this.scopeFilter();
    const subject = this.subjectFilter();
    if (!permissions)
      return permissions;
    const scopeIds = scope == null ? undefined : this.relatedScopeIds(scope);
    return permissions
      .filter(p => !scopeIds || scopeIds.has(p.sectionId!) || scopeIds.has(p.channelId!))
      .filter(p => subject == null || p.groupId === subject);
  });

  /**
   * The ids an overwrite may reference to match the scope filter:
   * a section includes all its channels, a channel includes its section.
   */
  private relatedScopeIds(id: string): Set<string> {
    const ids = new Set<string>([id]);
    const section = this.connection.section(id);
    if (section) {
      section.channels.forEach(channel => ids.add(channel.id));
    } else {
      const parent = this.connection.sectionOfChannel(id);
      if (parent)
        ids.add(parent.id);
    }
    return ids;
  }

  ngOnInit(): void {
    this.update();
    this.updatePermissions();
  }

  protected async update(){
    this.connection.rest.groupController.all().subscribe(value=>this.groups=value);
  }

  protected updatePermissions(){
    this.connection.rest.permissionController.all()
      .subscribe(value=>this.permissions.set(value))
  }

  protected create() {
    this.openEditor(undefined, created =>
      this.permissions.update(list => [...(list ?? []), created]));
  }

  protected edit(permission: PermissionOverwriteDTO) {
    this.openEditor(permission, edited =>
      this.permissions.update(list => list?.map(p => p.id === permission.id ? edited : p)));
  }

  protected delete(permission: PermissionOverwriteDTO) {
    if (!permission.id)
      return;
    // errors are shown by the default rest error handler
    this.connection.rest.permissionController._delete(permission.id)
      .subscribe(() => this.permissions.update(list => list?.filter(p => p.id !== permission.id)));
  }

  private openEditor(permission: PermissionOverwriteDTO | undefined, saved: (p: PermissionOverwriteDTO) => void) {
    this.contextMenuService.openPopup(PermissionOverwriteEditor, {
      connection: this.connection,
      permission: permission,
      groups: this.groups,
      saved: saved,
    }, {
      closeButton: true,
      fullHeight: false,
    });
  }

}
