// Fun fact buah.
import { FUN_FACTS } from '@/data/content';

export default function FunFactSection({ compact = false }) {
  if (compact) return (
    <section className="funCompact" id="fun">
      <div className="wrap">
        <h2>Fun Fact Buah</h2>
        <ul>
          {FUN_FACTS.map(f => (
            <li key={f.title}>
              <img src={f.img} alt="" loading="lazy" />
              <p><b>{f.title}</b>{f.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
  return (
    <section className="fun" id="fun">
      <img className="scallop" src="/assets/deco/scallop-mangga-top.svg" alt="" aria-hidden="true" />
      <div className="funBand">
        <div className="wrap">
          <div className="sectionHead stack center-head"><span className="eyebrow eyebrow-green">Tahukah kamu?</span><h2>Fun Fact Buah</h2></div>
          <div className="grid3">
            {FUN_FACTS.map((f, k) => (
              <article className={`funCard r${k + 1}`} key={f.title}>
                <img src={f.img} alt={f.title} loading="lazy" />
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
      <img className="scallop" src="/assets/deco/scallop-mangga-bottom.svg" alt="" aria-hidden="true" />
    </section>
  );
}
