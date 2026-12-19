import Runway from "@/components/Runway";
import Fabrics from "@/components/Fabrics";
import MadeToSize from "@/components/MadeToSize";
import { CONTACT, waLink } from "@/lib/data";

export default function Home() {
  return (
    <>
      <main id="main">
        <Runway />

        <Fabrics />

        <section className="closeup" aria-labelledby="closeup-head">
          <div className="container">
            <h2 id="closeup-head">How close can I look?</h2>
            <figure className="closeup__frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/looks/gold-detail.webp"
                width={1440}
                height={812}
                alt="Close view of the black and gold bubu: dotted lines and diamonds down the front, sunbursts on the sleeves"
                loading="lazy"
              />
              <figcaption>The gold bubu from look 1, up close: the front panel and one sleeve.</figcaption>
            </figure>
          </div>
        </section>

        <MadeToSize />

        <section className="statement" aria-label="Her line">
          <div className="container">
            <p className="statement__line">Explore your true style.</p>
            <p className="statement__by">Printed on every card Adépẹ̀jú hands over with a finished piece.</p>
          </div>
        </section>

        <section className="order" id="order" aria-labelledby="order-head">
          <div className="container order__grid">
            <h2 id="order-head">How do I order?</h2>
            <ul className="order__rows">
              <li>
                <h3>WhatsApp</h3>
                <p>
                  <a href={waLink("Hello Adépẹ̀jú, I would like to order.")} target="_blank" rel="noopener">
                    {CONTACT.whatsappDisplay}
                  </a>
                  <br />
                  Send the look, the fabric or your measurements.
                </p>
              </li>
              <li>
                <h3>Call</h3>
                <p>
                  <a href={`tel:${CONTACT.phone}`}>{CONTACT.phoneDisplay}</a>
                </p>
              </li>
              <li>
                <h3>Instagram</h3>
                <p>
                  <a href={`https://instagram.com/${CONTACT.instagram}`} target="_blank" rel="noopener">
                    @{CONTACT.instagram}
                  </a>
                </p>
              </li>
              <li>
                <h3>Delivery</h3>
                <p>
                  <span className="fill" data-fill="delivery">
                    Delivery areas and times to be added
                  </span>
                </p>
              </li>
            </ul>
          </div>
        </section>
      </main>

    </>
  );
}
