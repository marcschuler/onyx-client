import {Component, inject, Input, OnInit} from '@angular/core';
import {HttpErrorResponse} from '@angular/common/http';
import {FormsModule} from '@angular/forms';
import {LucideDynamicIcon, LucideMinus} from '@lucide/angular';
import {Icons} from '../../../../../../icons';
import {GroupDTO, PermissionOverwriteDTO, UserExtendedDTO} from '../../../../../../../api/onyx-server';
import {WebSocketServerConnection} from '../../../../../../services/websocket/WebSocketServerConnection';
import {POPUP_CONTEXT} from '../../../../../../services/ui/context-menu-service';
import {RestService} from '../../../../../../services/rest/rest-service';
import {ToastService, ToastType} from '../../../../../../services/ui/toast-service';
import {MultiSelect} from '../../../../../../components/ui/multi-select/multi-select';
import {SelectItem} from '../../../../../../components/ui/multi-select/select-item/select-item';

type Scope = PermissionOverwriteDTO.ScopeEnum;
type Subject = PermissionOverwriteDTO.SubjectEnum;
type Permission = PermissionOverwriteDTO.AllowEnum;
type PermissionState = 'ALLOW' | 'INHERIT' | 'DENY';

/** one row in the permission list: the hierarchy is encoded in the name (SERVER > SERVER_MANAGE > SERVER_MANAGE_NAME) */
interface PermissionRow {
  permission: Permission;
  label: string;
  depth: number;
}

/**
 * Creates or edits a single permission overwrite. Opened in a popup by the PermissionOverwritePanel.
 * Without a permission a new overwrite is created.
 */
@Component({
  selector: 'app-permission-overwrite-editor',
  imports: [
    FormsModule,
    MultiSelect,
    SelectItem,
    LucideDynamicIcon,
    LucideMinus,
  ],
  templateUrl: './permission-overwrite-editor.html',
  styleUrl: './permission-overwrite-editor.css',
})
export class PermissionOverwriteEditor implements OnInit {
  private popupContext = inject(POPUP_CONTEXT);
  private restService = inject(RestService);
  private toastService = inject(ToastService);

  @Input() connection!: WebSocketServerConnection;
  /** the overwrite to edit; undefined = create a new one */
  @Input() permission: PermissionOverwriteDTO | undefined;
  @Input() groups: GroupDTO[] | undefined;
  /** called with the stored overwrite (as returned by the server) after a successful save/create */
  @Input() saved: (permission: PermissionOverwriteDTO) => void = () => {};

  protected scope: Scope = 'SERVER';
  protected sectionId: string | null = null;
  protected channelId: string | null = null;
  protected tags = "";
  protected subject: Subject = 'EVERYONE';
  protected groupId: string | null = null;
  protected userId: string | null = null;
  protected states = new Map<Permission, PermissionState>();

  protected users: UserExtendedDTO[] | undefined;
  protected saving = false;

  protected readonly Icons = Icons;
  protected readonly scopes: { value: Scope, label: string }[] = [
    {value: 'SERVER', label: 'Server'},
    {value: 'SECTION', label: 'Section'},
    {value: 'CHANNEL', label: 'Channel'},
    {value: 'TAG', label: 'Tag'},
  ];
  protected readonly subjects: { value: Subject, label: string }[] = [
    {value: 'EVERYONE', label: 'Everyone'},
    {value: 'GROUP', label: 'Group'},
    {value: 'USER', label: 'User'},
  ];
  protected readonly rows: PermissionRow[] = Object.values(PermissionOverwriteDTO.AllowEnum)
    .map(permission => {
      const parts = permission.split('_');
      return {
        permission,
        label: parts[parts.length - 1].toLowerCase(),
        depth: parts.length - 1,
      };
    });

  get isNew() {
    return !this.permission?.id;
  }

  ngOnInit(): void {
    const p = this.permission;
    if (p) {
      this.scope = p.scope;
      this.sectionId = p.sectionId ?? null;
      this.channelId = p.channelId ?? null;
      this.tags = (p.tagIds ?? []).join(', ');
      this.subject = p.subject;
      this.groupId = p.groupId ?? null;
      this.userId = p.userId ?? null;
      // the generated DTO says Set, but JSON delivers arrays - both are iterable
      for (const allow of p.allow ?? [])
        this.states.set(allow, 'ALLOW');
      for (const deny of p.deny ?? [])
        this.states.set(deny, 'DENY');
    }
    if (!this.groups)
      this.connection.rest.groupController.all().subscribe(groups => this.groups = groups);
    this.connection.rest.userController.users().subscribe(users => this.users = users);
  }

  protected state(permission: Permission): PermissionState {
    return this.states.get(permission) ?? 'INHERIT';
  }

  protected setState(permission: Permission, state: PermissionState) {
    if (state === 'INHERIT')
      this.states.delete(permission);
    else
      this.states.set(permission, state);
  }

  protected get allowCount() {
    return [...this.states.values()].filter(s => s === 'ALLOW').length;
  }

  protected get denyCount() {
    return [...this.states.values()].filter(s => s === 'DENY').length;
  }

  protected get tagIds(): string[] {
    return this.tags.split(',').map(t => t.trim()).filter(t => t.length > 0);
  }

  protected get valid(): boolean {
    switch (this.scope) {
      case 'SECTION':
        if (!this.sectionId) return false;
        break;
      case 'CHANNEL':
        if (!this.channelId) return false;
        break;
      case 'TAG':
        if (this.tagIds.length === 0) return false;
        break;
    }
    switch (this.subject) {
      case 'GROUP':
        return !!this.groupId;
      case 'USER':
        return !!this.userId;
    }
    return true;
  }

  protected save() {
    if (!this.valid || this.saving)
      return;
    this.saving = true;

    const dto = this.buildDto();
    const request = this.isNew
      ? this.connection.rest.permissionController.create(dto)
      : this.connection.rest.permissionController.edit(this.permission!.id!, dto);

    request.subscribe({
      next: stored => {
        this.saving = false;
        this.toastService.create({
          type: ToastType.Success,
          title: this.isNew ? "Permission overwrite created" : "Permission overwrite saved",
        });
        this.saved(stored);
        this.popupContext.close();
      },
      error: (e: unknown) => {
        this.saving = false;
        if (e instanceof HttpErrorResponse)
          this.restService.handleError(e);
        else
          console.error("permission-overwrite-editor: could not save", e);
      }
    });
  }

  protected cancel() {
    this.popupContext.close();
  }

  private buildDto(): PermissionOverwriteDTO {
    const allow: Permission[] = [];
    const deny: Permission[] = [];
    this.states.forEach((state, permission) => (state === 'ALLOW' ? allow : deny).push(permission));

    return {
      scope: this.scope,
      sectionId: this.scope === 'SECTION' ? this.sectionId! : undefined,
      channelId: this.scope === 'CHANNEL' ? this.channelId! : undefined,
      tagIds: this.scope === 'TAG' ? this.tagIds : undefined,
      subject: this.subject,
      groupId: this.subject === 'GROUP' ? this.groupId! : undefined,
      userId: this.subject === 'USER' ? this.userId! : undefined,
      // a Set would be serialized as {} - send arrays, the server expects a JSON list
      allow: allow as unknown as Set<Permission>,
      deny: deny as unknown as Set<Permission>,
      limits: this.permission?.limits,
    };
  }
}
