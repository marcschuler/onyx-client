import {
  Component, ComponentRef,
  EventEmitter,
  inject, Injector,
  Input,
  Output, ViewChild, ViewContainerRef,
} from '@angular/core';
import {POPUP_CONTEXT} from '../../../services/ui/context-menu-service';
import {LucideDynamicIcon} from '@lucide/angular';
import {NgClass} from '@angular/common';
import {Icons} from '../../../icons';

@Component({
  selector: 'app-popup',
  imports: [
    LucideDynamicIcon,
    NgClass
  ],
  templateUrl: './popup.html',
  styleUrl: './popup.css'
})
export class Popup {
  protected popupContext = inject(POPUP_CONTEXT);
  protected readonly Icons = Icons;

  @Output() close = new EventEmitter<void>();

  @Input() closeButton: boolean = true;
  @Input() fullHeight = false;


  @ViewChild('vc', {read: ViewContainerRef, static: true})
  vc!: ViewContainerRef;

  childRef?: ComponentRef<any>;

  attachComponent<T>(component: any, data: Partial<T> | undefined, injector: Injector) {
    this.vc.clear();

    this.childRef = this.vc.createComponent(component, {
      injector: injector
    });
    // host elements are inline by default - make the content fill the popup so h-full works inside it
    this.childRef.location.nativeElement.classList.add('block', 'h-full');

    if (data && this.childRef.instance) {
      Object.assign(this.childRef.instance, data);
    }

    return this.childRef;
  }



  protected onOutOfBorder(event: MouseEvent) {
    if (event.target === event.currentTarget)
      this.closePopup()
  }

  protected closePopup(){
    this.popupContext.close();
    this.close.emit();
  }
}

