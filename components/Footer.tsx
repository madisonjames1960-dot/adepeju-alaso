import { Mark } from "./Logo";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="container">
        <p className="foot__mast">
          <Mark />
          <span>Adépẹ̀jú Aláṣọ</span>
        </p>
        <nav className="foot__links" aria-label="Footer">
          <a href="/#runway">Runway</a>
          <a href="/shop/">Shop</a>
          <a href="/shop/#fabrics-list">Fabrics</a>
          <a href="/#made-to-size">Made to size</a>
          <a href="/#order">Order</a>
        </nav>
        <p className="foot__legal">© 2026 Adépẹ̀jú Aláṣọ, also known as Apparels by Adépẹ̀jú.</p>
      </div>
    </footer>
  );
}
