import Hero3DCanvas from './Hero3DCanvas';
import { ArrowDown, ArrowUpRight, CodeXml, Mail, MapPin, Moon, Sun } from 'lucide-react';
import { PERSONAL } from '../data/config';

export default function Hero({ dark, onToggleTheme }) {
  return (
    <div className="container" id="top">
      <header className="mast">
        <a className="signature" href="#top"><b>YJ</b> Yash Jain</a>
        <nav aria-label="Portfolio">
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#education">Education</a>
          <a href={PERSONAL.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>
        </nav>
        <button className="mode" onClick={onToggleTheme} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
          {dark ? <Sun size={19}/> : <Moon size={19}/>}
        </button>
        <a className="action primary" href="#contact">Let's talk <ArrowUpRight size={18}/></a>
      </header>
      <section id="about" className="intro" aria-label="About Yash Jain">
        <div className="intro-copy">
          <p className="availability">Available for freelance work</p>
          <h1>Hi, I’m <em>Yash Jain.</em></h1>
          <h2>Full-stack developer &amp; backend engineer</h2>
          <p className="bio">I build web apps for students and local businesses, from sharing class notes at SVVV to handling courier enquiries in Indore.</p>
          <div className="intro-links">
            <a href={`mailto:${PERSONAL.email}`}><Mail size={17}/>{PERSONAL.email}</a>
            <a href={PERSONAL.github} target="_blank" rel="noreferrer" aria-label="GitHub profile @yshjain19">
              <i className="github-mark"/>{PERSONAL.username}
            </a>
          </div>
          <div className="actions">
            <a className="action primary" href="#projects">View projects <ArrowDown size={17}/></a>
            <a className="action" href={PERSONAL.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={17}/></a>
          </div>
        </div>
        <div className="portrait">
          <Hero3DCanvas />
          <img src={PERSONAL.avatar} alt="Yash Jain" width="300" height="300" />
          <span className="code-stamp"><CodeXml size={31}/></span>
          <span className="place"><MapPin size={16}/> Indore, India</span>
        </div>
      </section>
    </div>
  );
}
