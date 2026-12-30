import { Icon } from "./Icon";

export default function CollectionLink({ onClick }: { onClick?: () => void }) {
  return (
    <a className="cta" href="#collection" onClick={onClick}>
      Shop the collection <Icon name="arrow" />
    </a>
  );
}
