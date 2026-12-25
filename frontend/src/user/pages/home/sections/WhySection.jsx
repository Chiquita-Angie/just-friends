// "Kenapa Just Friends?" dengan pembatas scallop.
import { Droplet, Clock, Leaf, Users } from 'lucide-react';

const WHY = [
  [Droplet, '100% buah asli'],
  [Clock, 'Dibuat setelah dipesan'],
  [Leaf, 'Manisnya bisa diatur'],
  [Users, 'Siap buat acara']
];

export default function WhySection() {
  return (
    <section className="why">
      <img className="scallop" src="/assets/deco/scallop-dark-top.svg" alt="" aria-hidden="true" />
      <div className="whyBand">
        <div className="wrap">
          <h2>Kenapa Just Friends?</h2>
          <div className="whyGrid">
            {WHY.map(([Icon, t]) => (
              <div key={t}><Icon size={40} strokeWidth={1.6} className="whyIcon" /><strong>{t}</strong></div>
            ))}
          </div>
        </div>
      </div>
      <img className="scallop" src="/assets/deco/scallop-dark-bottom.svg" alt="" aria-hidden="true" />
    </section>
  );
}
