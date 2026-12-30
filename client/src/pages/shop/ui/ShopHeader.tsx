import { useSelector } from "react-redux";
import { selectItemCount } from "@/entities/cart";
import { Icon, Logo } from "@/shared/ui";

const links = [
  { href: "#collection", label: "Shop ceramics" },
  { href: "#studio", label: "Our story" },
  { href: "#notes", label: "Field notes" },
];

type ShopHeaderProps = {
  menuOpen: boolean;
  onMenuChange: (open: boolean) => void;
  onOpen: (panel: "search" | "basket") => void;
};

export default function ShopHeader({
  menuOpen,
  onMenuChange,
  onOpen,
}: ShopHeaderProps) {
  const count = useSelector(selectItemCount);

  return (
    <header
      className="header wrap"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          onMenuChange(false);
        }
      }}
    >
      <Logo />
      <nav className={menuOpen ? "open" : ""} id="navigation" aria-label="Main">
        {links.map(({ href, label }) => (
          <a key={href} href={href} onClick={() => onMenuChange(false)}>
            {label}
          </a>
        ))}
      </nav>
      <div className="tools">
        <button aria-label="Search ceramics" onClick={() => onOpen("search")}>
          <Icon name="search" />
        </button>
        <button
          aria-label={"Open basket, " + count + " items"}
          onClick={() => onOpen("basket")}
        >
          <Icon name="bag" />
          <span>Basket</span> ({count})
        </button>
        <button
          className="menu"
          aria-controls="navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          onClick={() => onMenuChange(!menuOpen)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </div>
    </header>
  );
}
