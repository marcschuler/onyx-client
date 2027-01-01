import {Component, inject, OnInit, signal} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {Toast} from '@shared/ui/toast/toast';
import {MenuService} from './shell/menu-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit{
  protected readonly title = signal('onyx');
  private menuService = inject(MenuService);

  ngOnInit(): void {
    this.menuService.init();
  }
}
