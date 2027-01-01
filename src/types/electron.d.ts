interface ScreenSource {
  id: string;
  name: string;
  thumbnail: string; // data url
}

interface Window {
  /** undefined when running in a browser */
  electronAPI?: {
    setApplicationMenu: (template: any[]) => void;
    onMenuItemClick: (callback: (id: string) => void) => void;
    /** undefined if the system shows its own picker (Wayland) */
    getScreenSources: () => Promise<ScreenSource[] | undefined>;
    /** sets the source for the next getDisplayMedia() call */
    selectScreenSource: (id: string) => Promise<void>;
  };
}
