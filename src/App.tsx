import { Component, useState, type ReactNode } from "react";
import Nav from "./components/Nav";
import Hero, { StatsBoard } from "./components/Hero";
import Tape from "./components/Tape";
import Offer from "./components/Offer";
import Tracks from "./components/Tracks";
import RoadTool from "./components/RoadTool";
import Projects from "./components/Projects";
import Instruments from "./components/Instruments";
import Journey from "./components/Journey";
import Profile from "./components/Profile";
import Services from "./components/Services";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Preloader from "./components/Preloader";
import StationRail from "./components/StationRail";

type Phase = "loading" | "leaving" | "done";

/** One failing section must never take the whole page down. */
class Guard extends Component<{ children: ReactNode; label?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    if (!this.props.label) return null;
    return (
      <div className="mx-auto my-10 w-[calc(100%-2.5rem)] max-w-xl border border-danger/40 bg-danger/10 p-6 text-center clip-plate">
        <p className="text-[14px] font-semibold text-paper">{this.props.label}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 bg-safety px-5 py-2.5 text-[13px] font-bold text-ink clip-plate-sm"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>("loading");

  return (
    <Guard label="حدث خطأ غير متوقع">
      {phase !== "done" && (
        <Preloader onLeave={() => setPhase("leaving")} onDone={() => setPhase("done")} />
      )}

      <div id="main" className="relative bg-ink text-paper">
        {/* film-grain overlay */}
        <div className="noise-layer pointer-events-none fixed inset-0 z-[65] opacity-[0.05] mix-blend-overlay" aria-hidden />

        <Nav />
        <StationRail />

        <main>
          <Guard label="تعذّر تحميل المشهد الرئيسي">
            <Hero ready={phase !== "loading"} />
          </Guard>
          <StatsBoard />
          <Tape />
          <Guard>
            <Offer />
          </Guard>
          <Guard>
            <Tracks />
          </Guard>
          <Guard label="تعذّر تحميل حاسبة الكميات">
            <RoadTool />
          </Guard>
          <Guard>
            <Projects />
          </Guard>
          <Guard>
            <Instruments />
          </Guard>
          <Guard>
            <Journey />
          </Guard>
          <Guard>
            <Profile />
          </Guard>
          <Tape reverse />
          <Guard>
            <Services />
          </Guard>
          <Guard>
            <Contact />
          </Guard>
        </main>

        <Footer />
      </div>
    </Guard>
  );
}
