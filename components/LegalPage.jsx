import Link from "next/link";
import { branches, mapUrl } from "@/lib/site";
import { LEGAL_UPDATED, business } from "@/lib/business-info";
import { isPageReady } from "@/lib/legal-pages";

const GAP = /(\[[^\]\n]+\])/;

/** متن را می‌نویسد و جای خالی‌های [ ] را زرد علامت می‌زند تا از چشم نیفتند. */
function Text({ children }) {
  return String(children)
    .split(GAP)
    .map((part, index) =>
      part.startsWith("[") && part.endsWith("]") ? (
        <mark key={index} className="legal-gap">
          {part}
        </mark>
      ) : (
        part
      ),
    );
}

function BranchList() {
  return (
    <ul className="legal-branches">
      {branches.map((branch) => (
        <li key={branch.name}>
          <b>{branch.name}</b>
          <span>{branch.place}</span>
          <a href={mapUrl(branch.q)} target="_blank" rel="noopener noreferrer">
            مسیریابی روی نقشه<span className="sr"> (در تب جدید)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function ContactList({ email, hours }) {
  const emailIsReal = !/^\[/.test(email);
  return (
    <dl className="legal-contact">
      <div>
        <dt>تلفن</dt>
        <dd>
          <a href={`tel:${business.phone.tel}`} dir="ltr">
            {business.phone.display}
          </a>
        </dd>
      </div>
      <div>
        <dt>ایمیل</dt>
        <dd>{emailIsReal ? <a href={`mailto:${email}`}>{email}</a> : <Text>{email}</Text>}</dd>
      </div>
      <div>
        <dt>ساعت پاسخ‌گویی</dt>
        <dd>
          <Text>{hours}</Text>
        </dd>
      </div>
    </dl>
  );
}

function Block({ block }) {
  if (block.p) {
    return (
      <p>
        <Text>{block.p}</Text>
      </p>
    );
  }
  if (block.ul || block.ol) {
    const Tag = block.ul ? "ul" : "ol";
    return (
      <Tag>
        {(block.ul ?? block.ol).map((item, index) => (
          <li key={index}>
            <Text>{item}</Text>
          </li>
        ))}
      </Tag>
    );
  }
  if (block.branches) return <BranchList />;
  if (block.contact) return <ContactList {...block.contact} />;
  return null;
}

export default function LegalPage({ page }) {
  const ready = isPageReady(page);
  // یادآوری فقط برای صاحب سایت (محلی و پیش‌نمایش)؛ روی دامنه‌ی اصلی دیده نمی‌شود.
  const showDraftNotice = !ready && process.env.VERCEL_ENV !== "production";
  const sections = page.sections ?? [];

  return (
    <article className="page legal">
      <nav className="legal-crumbs" aria-label="مسیر صفحه">
        <Link href="/">خانه</Link>
        <span aria-hidden="true"> › </span>
        <span aria-current="page">{page.title}</span>
      </nav>

      <h1>{page.title}</h1>
      <p className="legal-meta">آخرین بازبینی: {LEGAL_UPDATED}</p>
      <p className="legal-intro">
        <Text>{page.intro}</Text>
      </p>

      {showDraftNotice && (
        <p className="legal-draft" role="note">
          این صفحه هنوز جای خالی دارد (بخش‌های زردرنگ). تا پر نشوند، صفحه برای گوگل نامرئی است و در sitemap نمی‌آید.
        </p>
      )}

      {sections.length >= 6 && (
        <nav className="legal-toc" aria-label="فهرست مطالب">
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {page.kind === "faq" ? (
        <div className="acc">
          {page.faq.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>
                <Text>{item.a}</Text>
              </p>
            </details>
          ))}
        </div>
      ) : (
        sections.map((section) => (
          <section key={section.id} id={section.id} className="legal-sec" aria-labelledby={`${section.id}-title`}>
            <h2 id={`${section.id}-title`}>{section.title}</h2>
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </section>
        ))
      )}
    </article>
  );
}
