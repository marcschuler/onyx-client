import {Component, Input} from '@angular/core';

/** A card for related settings. Put ui-setting elements directly inside */
@Component({
  selector: 'ui-setting-group',
  imports: [],
  host: {class: 'block'},
  templateUrl: './setting-group.html',
})
export class SettingGroup {
  // not "title": the browser would show it as a tooltip
  @Input() heading?: string;
}
