import {Component, inject, Input} from '@angular/core';
import {POPUP_CONTEXT} from '../../../services/ui/context-menu-service';

/**
 * Lets the user choose a screen or window. Only needed where the system has no own picker.
 */
@Component({
  selector: 'app-screen-picker',
  templateUrl: './screen-picker.html',
})
export class ScreenPicker {
  @Input() sources!: ScreenSource[];
  @Input() onSelect!: (source: ScreenSource) => void;

  private popup = inject(POPUP_CONTEXT);

  protected select(source: ScreenSource) {
    this.onSelect(source);
    this.popup.close();
  }
}
