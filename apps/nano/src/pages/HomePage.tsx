import { Api } from '../sections/Api';
import { Architecture } from '../sections/Architecture';
import { Cli } from '../sections/Cli';
import { Docs } from '../sections/Docs';
import { Execution } from '../sections/Execution';
import { GetStarted } from '../sections/GetStarted';
import { Hardware } from '../sections/Hardware';
import { Hero } from '../sections/Hero';
import { Models } from '../sections/Models';
import { Performance } from '../sections/Performance';
import { Runtime } from '../sections/Runtime';

/** nano.jafari.tech — one page, sections only (SiteShell renders <main>). */
export function HomePage() {
  return (
    <>
      <Hero />
      <Architecture />
      <Execution />
      <Hardware />
      <Models />
      <Runtime />
      <Performance />
      <Cli />
      <Api />
      <GetStarted />
      <Docs />
    </>
  );
}
