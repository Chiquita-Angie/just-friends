// Credits: mitra UMKM dan tim capstone.
import { TEAM, PARTNER } from '@/data/content';

const ROLE_TONE = { 'Fullstack Developer': 'warn', 'AI Engineer': 'soft', 'Data Scientist': 'info' };

export default function CreditsSection() {
  return (
    <section className="section credits" id="credits">
      <div className="wrap">
        <div className="sectionHead">
          <div><span className="eyebrow">Credits</span><h2>Di Balik Segarnya<br />Just Friends.</h2></div>
          <p>Dibuat Tim Capstone A26-CS235 bersama pemilik Just Friends.</p>
        </div>
        <div className="creditsBody">
          <div className="partnerCard">
            <span className="eyebrow eyebrow-mangga">Mitra UMKM</span>
            <h3>{PARTNER.name}</h3>
            <strong>{PARTNER.role}</strong>
          </div>
          <div className="team">
            <div className="teamHead"><h3>Tim Capstone A26-CS235</h3><span className="programTag">Asah 2026 · Dicoding × GoTo</span></div>
            <div className="teamGrid">
              {TEAM.map(([n, r]) => (
                <div className="member" key={n}>
                  <div><b>{n}</b><span className={`rolePill ${ROLE_TONE[r] || 'soft'}`}>{r}</span></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
