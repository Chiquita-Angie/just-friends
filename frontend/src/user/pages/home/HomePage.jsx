// Beranda: susunan section sesuai Figma "Design User".
import { useMenu, useStore } from '@/store';
import { useIsMobile } from '@/lib/useIsMobile';
import MenuPage from '@/user/pages/MenuPage';
import { RecentOrder } from '@/user/layout/RecentOrder';
import { NextBooth } from '@/user/layout/NextBooth';
import { BoothBanner } from '@/user/layout/BoothBanner';
import HeroSection from './sections/HeroSection';
import WhySection from './sections/WhySection';
import MenuSection from './sections/MenuSection';
import ComingSoonSection from './sections/ComingSoonSection';
import BulkSection from './sections/BulkSection';
import StepsSection from './sections/StepsSection';
import FunFactSection from './sections/FunFactSection';
import CreditsSection from './sections/CreditsSection';

export default function HomePage() {
  const menu = useMenu();
  const { info } = useStore();
  const isMobile = useIsMobile();
  // HP: langsung ke botol dan menu; section pemasaran lain tidak ditampilkan.
  if (isMobile) return (
    <main>
      <BoothBanner />
      <HeroSection menu={menu} compact />
      <RecentOrder />
      <NextBooth />
      <MenuPage embedded />
      <FunFactSection compact />
      <CreditsSection />
    </main>
  );
  return (
    <main>
      <HeroSection menu={menu} />
      <BoothBanner />
      <RecentOrder />
      <WhySection />
      <MenuSection menu={menu} />
      <ComingSoonSection menu={menu} />
      <BulkSection menu={menu} info={info} />
      <StepsSection info={info} />
      <FunFactSection />
      <CreditsSection />
    </main>
  );
}
