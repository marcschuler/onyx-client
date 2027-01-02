import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideHttpClient} from '@angular/common/http';
import {of} from 'rxjs';
import {ServerDTO} from '@api';
import {WebSocketServerConnection} from '@core/connection/web-socket-server-connection';
import {WebSocketService} from '@core/connection/web-socket-service';
import {EventHandler} from '@core/util/list-util';

import ServerAdministrationPanel from './server-administration-panel';

describe('ServerAdministrationPanel', () => {
  let component: ServerAdministrationPanel;
  let fixture: ComponentFixture<ServerAdministrationPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ServerAdministrationPanel],
      providers: [
        provideHttpClient(),
        // the real one starts the timers of the peer connections
        {provide: WebSocketService, useValue: {onServerClose: new EventHandler<void>()}}
      ]
    })
    .compileComponents();

    const server = {
      id: 'server', name: 'Server', publicKey: {}, description: [],
      settings: {newUsersNeedInvite: false, password: false, reactionEmojis: ['👍']}
    } as ServerDTO;

    fixture = TestBed.createComponent(ServerAdministrationPanel);
    component = fixture.componentInstance;
    component.connection = {
      server: {info: server},
      rest: {serverController: {get: () => of(server)}}
    } as unknown as WebSocketServerConnection;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('adds the emoji chosen in the popup and closes it', async () => {
    const addButton = Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button'))
      .find(b => b.textContent?.trim() === 'add emoji')!;
    addButton.click();

    const popupEmoji = () => document.querySelector<HTMLButtonElement>('app-popup app-emoji-picker button.emoji');
    await import('emojibase-data/en/compact.json');
    await fixture.whenStable();
    TestBed.tick();
    const emoji = popupEmoji()!.textContent!.trim();
    popupEmoji()!.click();

    expect(component.server!.settings.reactionEmojis).toEqual(['👍', emoji]);
    expect(popupEmoji()).toBeNull();
  });
});
