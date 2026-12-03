import { AboutTeaser } from '../sections/AboutTeaser';
import { Architecture } from '../sections/Architecture';
import { ClosingCta } from '../sections/ClosingCta';
import { Ecosystem } from '../sections/Ecosystem';
import { Hero } from '../sections/Hero';
import { Philosophy } from '../sections/Philosophy';

export function HomePage() {
  return (
    <>
      <Hero />
      <Ecosystem />
      <Philosophy />
      <Architecture />
      <AboutTeaser />
      <ClosingCta />
    </>
  );
}
