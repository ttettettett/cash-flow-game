import { Icon, type IconName } from "./Icon";

type ActionCardProps = {
  title: string;
  subtitle?: string;
  icon?: IconName;
  onClick: () => void;
  disabled?: boolean;
};

export function ActionCard({ title, subtitle, icon, onClick, disabled }: ActionCardProps) {
  return (
    <button className="action-card" type="button" onClick={onClick} disabled={disabled}>
      {icon ? (
        <span className="action-card__icon">
          <Icon name={icon} />
        </span>
      ) : null}
      <span className="action-card__copy">
        <strong>{title}</strong>
        {subtitle ? <span>{subtitle}</span> : null}
      </span>
    </button>
  );
}
