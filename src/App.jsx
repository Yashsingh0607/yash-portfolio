import TopBar from "./components/TopBar";
import Stage from "./components/Stage";
import Hud from "./components/Hud";
import Story from "./components/Story";
import Hero from "./components/Hero";
import About from "./components/About";
import Path from "./components/Path";
import Projects from "./components/Projects";
import Demo from "./components/Demo";
import Skills from "./components/Skills";
import Coding from "./components/Coding";
import Certificates from "./components/Certificates";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import MusicPlayer from "./components/MusicPlayer";

export default function App() {
  return (
    <>
      <a
        href="#about"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-ice focus:px-4 focus:py-2 focus:text-on"
      >
        Skip to content
      </a>
      <Stage />
      <Hud />
      <Story />
      <TopBar />
      <div className="relative z-10">
        <main>
          <Hero />
          <About />
          <Path />
          <Projects />
          <Demo />
          <Skills />
          <Coding />
          <Certificates />
          <Contact />
        </main>
        <Footer />
      </div>
      <MusicPlayer />
    </>
  );
}
