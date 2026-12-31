import { useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PROJECTS, FEATURED_COUNT } from '../data/config';
import ProjectCard from './ProjectCard';

const categories = ['All', ...new Set(PROJECTS.map(p => p.category))];

export default function Projects() {
  const grid = useRef(null);
  const [selected, setSelected] = useState('All');
  const [expanded, setExpanded] = useState(false);
  const matches = PROJECTS.filter(p => selected === 'All' || p.category === selected);
  const visible = expanded ? matches : matches.slice(0, FEATURED_COUNT);

  function toggleProjects(event) {
    const button = event.currentTarget;
    setExpanded(!expanded);
    if (!expanded && event.detail === 0) {
      requestAnimationFrame(() => grid.current?.children[FEATURED_COUNT]?.querySelector('a')?.focus());
    } else if (expanded) {
      requestAnimationFrame(() => button.scrollIntoView({ block: 'nearest', behavior: 'instant' }));
    }
  }

  return (
    <section className="container showcase" id="projects" aria-labelledby="projects-heading">
      <div className="showcase-head">
        <h2 id="projects-heading">Featured <em>projects.</em></h2>
        <div className="filters" role="group" aria-label="Filter projects">
          {categories.map(category => (
            <button key={category} aria-pressed={selected === category} onClick={() => {
              setSelected(category);
              setExpanded(false);
            }}>
              {category}
            </button>
          ))}
        </div>
      </div>
      <div ref={grid} className="work-grid" id="project-grid">
        {visible.map(project => <ProjectCard key={project.id} project={project} />)}
      </div>
      {matches.length > FEATURED_COUNT && (
        <div className="project-toggle">
          <span role="status">Showing {visible.length} of {matches.length} projects</span>
          <button className="action primary" aria-controls="project-grid" aria-expanded={expanded} onClick={toggleProjects}>
            {expanded ? <>Show Less <ChevronUp size={18} /></> : <>Show More <ChevronDown size={18} /></>}
          </button>
        </div>
      )}
    </section>
  );
}
