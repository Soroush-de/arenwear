import Reveal from "./Reveal";
import { branches, mapUrl, site } from "@/lib/site";

export default function Branches({ id = "branches", title = "بیا و امتحانش کن" }) {
  return (
    <section className="section" id={id} aria-labelledby={`${id}-t`}>
      <Reveal className="sec-head">
        <p className="eyebrow">چهار شعبه در اصفهان</p>
        <h2 id={`${id}-t`}>{title}</h2>
      </Reveal>
      <ul className="branch-list">
        {branches.map((b) => (
          <Reveal as="li" key={b.name}>
            <div>
              <h3>{b.name}</h3>
              <p className="muted">{b.place}</p>
            </div>
            <a className="btn ghost sm" href={mapUrl(b.q)} target="_blank" rel="noreferrer" aria-label={`مسیریابی به شعبه‌ی ${b.name}`}>مسیریابی</a>
          </Reveal>
        ))}
      </ul>
      <p className="phone-row"><span className="muted">تلفن تماس</span><a href={`tel:${site.phone.tel}`} dir="ltr">{site.phone.display}</a></p>
    </section>
  );
}
