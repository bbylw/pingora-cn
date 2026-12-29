import { CratesAtlas } from "./components/CratesAtlas";
import { Ethos } from "./components/Ethos";
import { FailoverLab } from "./components/FailoverLab";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Manual } from "./components/Manual";
import { NumbersBand } from "./components/NumbersBand";
import { PhaseExplorer } from "./components/PhaseExplorer";
import { QuickStart } from "./components/QuickStart";
import { Releases } from "./components/Releases";
import { SectionRail } from "./components/SectionRail";

export default function App() {
  return (
    <>
      <a className="skip-link" href="#main">
        跳到正文
      </a>
      <Header />
      <SectionRail />
      <main id="main">
        <Hero />
        <Ethos />
        <NumbersBand />
        <PhaseExplorer />
        <FailoverLab />
        <CratesAtlas />
        <QuickStart />
        <Manual />
        <Releases />
      </main>
      <Footer />
    </>
  );
}
