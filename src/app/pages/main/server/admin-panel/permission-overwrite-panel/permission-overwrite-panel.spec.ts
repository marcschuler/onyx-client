import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PermissionOverwritePanel } from './permission-overwrite-panel';

describe('PermissionOverwritePanel', () => {
  let component: PermissionOverwritePanel;
  let fixture: ComponentFixture<PermissionOverwritePanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PermissionOverwritePanel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PermissionOverwritePanel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
