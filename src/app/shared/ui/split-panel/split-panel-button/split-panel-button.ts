import {Component, ContentChildren, EventEmitter, inject, Input, Output, QueryList} from '@angular/core';
import {LucideDynamicIcon, LucideIcon} from '@lucide/angular';

@Component({
  selector: 'ui-split-panel-button',
  imports: [
    LucideDynamicIcon
  ],
  templateUrl: './split-panel-button.html',
  styleUrl: './split-panel-button.css',
})
export class SplitPanelButton {

  @Input() value!: any;
  @Input() name?: string;
  @Input() icon: LucideIcon | undefined;
  @Input() iconSelected: LucideIcon | undefined;

  @Input() selected = false;
  @Input() childSelected = false;
  /** true if this button is nested in another button */
  protected readonly isChild: boolean = inject(SplitPanelButton, {optional: true, skipSelf: true}) !== null;

  @Output() onClick = new EventEmitter<SplitPanelButtonEvent>();

  @ContentChildren(SplitPanelButton) buttons!: QueryList<SplitPanelButton>;

  ngAfterContentInit() {
    this.buttons.forEach(btn => this.subscribe(btn));

    this.buttons.changes.subscribe((list: QueryList<SplitPanelButton>) => {
      list.forEach(btn => {
        this.subscribe(btn);
      });
    });
  }

  private subscribe(button: SplitPanelButton) {
    button.onClick.subscribe((value: SplitPanelButtonEvent) => {
      this.onClick.emit(value);
    });
  }

  public onAnyButtonSelected(event: SplitPanelButtonEvent) {
    this.selected = event.value == this.value;
    this.childSelected = this.buttons.filter(b => event.value == b.value).length > 0;
    this.buttons.forEach(button => button.onAnyButtonSelected(event));
  }


  protected click() {
    this.onClick.emit({
      name: this.name || this.value,
      value: this.value
    });
  }
}

// the event that gets passed to split-panel. name may equal to value but can contain a user friendly name
export interface SplitPanelButtonEvent {
  name: string;
  value: string;
}
