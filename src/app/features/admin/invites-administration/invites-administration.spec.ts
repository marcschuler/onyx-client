import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvitesAdministration } from './invites-administration';

describe('InvitesAdministration', () => {
  let component: InvitesAdministration;
  let fixture: ComponentFixture<InvitesAdministration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvitesAdministration]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvitesAdministration);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
