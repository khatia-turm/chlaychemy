import { Icon, Logo } from "@/shared/ui";

export default function ShopFooter() {
  return (
    <footer>
      <div className="wrap">
        <Logo />
        <p>Handmade for the beautifully ordinary.</p>
        <a href="#top">
          Back to the top <Icon name="arrowUp" />
        </a>
      </div>
    </footer>
  );
}
