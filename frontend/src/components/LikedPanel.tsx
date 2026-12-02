import DramaCard from "../DramaCard";
import type { Drama } from "../types";

type LikedPanelProps = {
  open: boolean;
  dramas: Drama[];
  onClose: () => void;
  onToggleLike: (id: number) => void;
};

function LikedPanel({ open, dramas, onClose, onToggleLike }: LikedPanelProps) {
  if (!open) return null;

  return (
    <div className="panel-overlay" onClick={onClose}>
      <aside className="panel" onClick={(e) => e.stopPropagation()}>
        <div className="panel-header">
          <h2>Your liked dramas</h2>
          <button className="panel-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {dramas.length === 0 ? (
          <p className="panel-empty">
            Nothing here yet. Tap the heart on a drama to save it.
          </p>
        ) : (
          <div className="panel-list">
            {dramas.map((drama) => (
              <DramaCard
                key={drama.id}
                drama={drama}
                liked={true}
                onLike={() => onToggleLike(drama.id)}
              />
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
export default LikedPanel;