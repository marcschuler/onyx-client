import {Component, signal} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitPanelButton } from './split-panel-button';

describe('SplitPanelButton', () => {
  let component: SplitPanelButton;
  let fixture: ComponentFixture<SplitPanelButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SplitPanelButton]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SplitPanelButton);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

@Component({
  imports: [SplitPanelButton],
  template: `
    <ui-split-panel-button value="Groups" [selected]="true">
      @for (group of groups(); track group) {
        <ui-split-panel-button [value]="group"></ui-split-panel-button>
      }
    </ui-split-panel-button>`
})
class LateChildrenHost {
  groups = signal<string[]>([]);
}

describe('SplitPanelButton with children', () => {
  it('indents children that are added later', () => {
    const fixture = TestBed.createComponent(LateChildrenHost);
    fixture.detectChanges();

    fixture.componentInstance.groups.set(['Admin', 'Mod']);
    fixture.detectChanges();

    const buttons: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('button'));
    expect(buttons.map(b => b.classList.contains('ml-4'))).toEqual([false, true, true]);
  });
});
