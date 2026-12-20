import {
  LucideArrowDown,
  LucideArrowRight,
  LucideArrowUp,
  LucideCheck,
  LucideChevronDown,
  LucideChevronUp,
  LucideCircleSlash2,
  LucideCircleUser,
  LucideCornerDownRight,
  LucideGamepadDirectional,
  LucideGhost,
  LucideGripVertical,
  LucideHexagon,
  LucideIdCardLanyard,
  LucideImageOff,
  LucideKeyRound,
  LucideLockKeyhole,
  LucideLogIn,
  LucideLogOut,
  LucideRefreshCw,
  LucideServer,
  LucideTicketSlash,
  LucideTrash2,
  LucideUngroup,
  LucideUserX,
  LucideX
} from '@lucide/angular';

/**
 * Icons with a fixed meaning in the app, named after what they stand for.
 * Usage: <svg [lucideIcon]="Icons.channelIcon" class="size-4"></svg>
 */
export class Icons {
  // things
  static readonly serverIcon = LucideServer;
  static readonly sectionIcon = LucideUngroup;
  static readonly channelIcon = LucideHexagon;
  static readonly groupIcon = LucideIdCardLanyard;
  static readonly accountIcon = LucideCircleUser;
  static readonly inviteIcon = LucideTicketSlash;
  static readonly keyIcon = LucideKeyRound;
  static readonly gameIcon = LucideGamepadDirectional;

  // states
  static readonly passwordIcon = LucideLockKeyhole;
  static readonly temporaryIcon = LucideGhost;
  static readonly emptyChatIcon = LucideGhost;
  static readonly noImageIcon = LucideImageOff;
  static readonly loadingIcon = LucideRefreshCw;
  static readonly checkIcon = LucideCheck;

  // actions
  static readonly joinIcon = LucideLogIn;
  static readonly leaveIcon = LucideLogOut;
  static readonly replyIcon = LucideCornerDownRight;
  static readonly deleteIcon = LucideTrash2;
  static readonly kickIcon = LucideCircleSlash2;
  static readonly banIcon = LucideUserX;
  static readonly allowIcon = LucideCheck;
  static readonly denyIcon = LucideX;

  // controls
  static readonly closeIcon = LucideX;
  static readonly clearIcon = LucideX;
  static readonly nextIcon = LucideArrowRight;
  static readonly expandIcon = LucideChevronDown;
  static readonly collapseIcon = LucideChevronUp;
  static readonly moveUpIcon = LucideArrowUp;
  static readonly moveDownIcon = LucideArrowDown;
  static readonly dragIcon = LucideGripVertical;
}
