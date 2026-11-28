const singletonPopups = new WeakSet<Function>();

/**
 * Marks a component as a singleton popup: ContextMenuService.openPopup will not open a second
 * instance while one is already open.
 */
export function SingletonPopup(): ClassDecorator {
  return target => {
    singletonPopups.add(target);
  };
}

export function isSingletonPopup(component: Function): boolean {
  return singletonPopups.has(component);
}
