import {Pipe, PipeTransform} from '@angular/core';

@Pipe({
  name: 'itemFromId',
})
export class ItemFromIdPipe implements PipeTransform {

  transform<T extends Idable>(value: string | undefined, list: T[] | undefined): T | undefined {
    if (!list)
      return undefined;
    if (!value)
      return undefined;
    return list.find(item => item.id === value);
  }

}

export interface Idable {
  id: string | any;
}
