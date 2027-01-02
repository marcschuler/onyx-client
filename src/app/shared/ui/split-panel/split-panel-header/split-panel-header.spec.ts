import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitPanelHeader } from './split-panel-header';

describe('SplitPanelHeader', () => {
  let component: SplitPanelHeader;
  let fixture: ComponentFixture<SplitPanelHeader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SplitPanelHeader]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SplitPanelHeader);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
