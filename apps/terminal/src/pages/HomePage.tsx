import { Architecture } from '../sections/Architecture';
import { Automation } from '../sections/Automation';
import { Docs } from '../sections/Docs';
import { Experience } from '../sections/Experience';
import { FilesTunnels } from '../sections/FilesTunnels';
import { GetStarted } from '../sections/GetStarted';
import { Hero } from '../sections/Hero';
import { Metrics } from '../sections/Metrics';
import { Platforms } from '../sections/Platforms';
import { Servers } from '../sections/Servers';
import { TerminalEnv } from '../sections/TerminalEnv';

/** terminal.jafari.tech — one page; every section id is a sub-navigation target. */
export function HomePage() {
  return (
    <>
      <Hero />
      <Servers />
      <TerminalEnv />
      <FilesTunnels />
      <Metrics />
      <Automation />
      <Experience />
      <Architecture />
      <Platforms />
      <Docs />
      <GetStarted />
    </>
  );
}
