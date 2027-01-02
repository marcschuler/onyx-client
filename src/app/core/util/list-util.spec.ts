import {moveDownInList, moveUpInList} from './list-util';

describe('moving items in a list', () => {
  it('moves an item up', () => {
    const list = ['a', 'b', 'c'];
    moveUpInList(list, 1);
    expect(list).toEqual(['b', 'a', 'c']);
  });

  it('moves an item down', () => {
    const list = ['a', 'b', 'c'];
    moveDownInList(list, 1);
    expect(list).toEqual(['a', 'c', 'b']);
  });

  it('keeps the list if the item is already at the end', () => {
    const list = ['a', 'b', 'c'];
    moveUpInList(list, 0);
    moveDownInList(list, 2);
    expect(list).toEqual(['a', 'b', 'c']);
  });
});
