import { Daisy, Icon } from "@/shared/ui";

type AnnouncementProps = {
  paused: boolean;
  onToggleMotion?: () => void;
};

export default function Announcement({
  paused,
  onToggleMotion,
}: AnnouncementProps) {
  return (
    <div className="announcement">
      <a href="#collection">
        <Daisy /> Fresh from the kiln · Shop the latest pieces <Daisy />
      </a>
      {onToggleMotion && (
        <button
          aria-label={paused ? "Resume motion" : "Pause motion"}
          onClick={onToggleMotion}
        >
          <Icon name={paused ? "play" : "pause"} />
        </button>
      )}
    </div>
  );
}
