import {Component, Input} from '@angular/core';
import {LucideDynamicIcon} from '@lucide/angular';
import {Icons} from '../../../icons';

@Component({
  selector: 'app-spinner',
  imports: [
    LucideDynamicIcon
  ],
  templateUrl: './spinner.html',
  styleUrl: './spinner.css'
})
export class Spinner {
  @Input() running = true;

  protected readonly Icons = Icons;
}
