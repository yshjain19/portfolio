import { useState } from 'react';
import { PROJECTS } from '../data/config';
import ProjectCard from './ProjectCard';

const categories = ['All', ...new Set(PROJECTS.map(p => p.category))];

export default function Projects() {
  const [selected, setSelected] = useState('All');
  const visible = PROJECTS.filter(p => selected === 'All' || p.category === selected);

  return (
    <section className="container showcase" id="projects" aria-labelledby="projects-heading">
      <div className="showcase-head">
        <h2 id="projects-heading">Featured <em>projects.</em></h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {categories.map(category => (
            <button key={category} aria-pressed={selected === category} onClick={() => setSelected(category)}>
              {category}
            </button>
          ))}
        </div>
      </div>
      <div className="work-grid" aria-live="polite">
        {visible.map(project => <ProjectCard key={project.id} project={project} />)}
      </div>
    </section>
  );
}
