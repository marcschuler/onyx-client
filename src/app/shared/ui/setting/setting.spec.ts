import {Component} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Setting} from './setting';
import {SettingGroup} from './setting-group/setting-group';

@Component({
  imports: [Setting, SettingGroup],
  template: `
    <ui-setting-group heading="Behaviour">
      <ui-setting label="Name"><input></ui-setting>
      <ui-setting label="Priority" description="Higher is first."><input id="own-id"></ui-setting>
      <ui-setting label="Chat"><button>None</button></ui-setting>
      <ui-setting><label for="custom">Custom</label><input id="custom"></ui-setting>
    </ui-setting-group>`
})
class Host {
}

describe('Setting', () => {
  let fixture: ComponentFixture<Host>;
  let settings: HTMLElement[];

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    await fixture.whenStable();
    settings = Array.from(fixture.nativeElement.querySelectorAll('ui-setting'));
  });

  it('shows the heading of the group', () => {
    expect(fixture.nativeElement.querySelector('h3').textContent).toBe('Behaviour');
  });

  it('connects the label with the field', () => {
    expect(settings[0].querySelector('label')!.control).toBe(settings[0].querySelector('input'));
  });

  it('keeps an existing id of the field', () => {
    expect(settings[1].querySelector('input')!.id).toBe('own-id');
    expect(settings[1].querySelector('label')!.control).toBe(settings[1].querySelector('input'));
  });

  it('names and describes the control', () => {
    const group = settings[1].querySelector('[role=group]')!;
    const text = (attribute: string) => document.getElementById(group.getAttribute(attribute)!)!.textContent;
    expect(text('aria-labelledby')).toBe('Priority');
    expect(text('aria-describedby')).toBe('Higher is first.');
  });

  it('does not connect the label with a button', () => {
    expect(settings[2].querySelector('label')!.control).toBeNull();
    expect(settings[2].querySelector('[role=group]')!.hasAttribute('aria-describedby')).toBeFalse();
  });

  it('only shows the content without a label', () => {
    expect(settings[3].querySelectorAll('label').length).toBe(1);
    expect(settings[3].querySelector('[role=group]')).toBeNull();
  });
});
