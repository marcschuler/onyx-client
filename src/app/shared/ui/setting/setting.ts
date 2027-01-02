import {afterNextRender, Component, ElementRef, Input, signal, viewChild} from '@angular/core';

let nextId = 0;

/** One setting: label and description on the left, the control (content) on the right */
@Component({
  selector: 'ui-setting',
  imports: [],
  host: {class: 'block @container'},
  templateUrl: './setting.html',
})
export class Setting {
  /** leave it out if the content brings its own label, the content then gets the full width */
  @Input() label?: string;
  @Input() description?: string;
  /** puts the control below the text in full width, e.g. for a textarea */
  @Input() stacked = false;

  protected readonly id = 'setting-' + nextId++;
  /** the field that is focused by clicking the label, undefined for e.g. a group of buttons */
  protected readonly fieldId = signal<string | undefined>(undefined);

  private control = viewChild.required<ElementRef<HTMLElement>>('control');

  constructor() {
    afterNextRender(() => {
      if (!this.label)
        return;
      const field = this.control().nativeElement.querySelector('input, textarea, select');
      if (!field)
        return;
      field.id ||= this.id + '-field';
      this.fieldId.set(field.id);
    });
  }
}
