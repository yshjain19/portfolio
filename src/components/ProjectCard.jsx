import { use3DTilt } from '../utils/use3DTilt';
import { ArrowUpRight, CodeXml } from 'lucide-react';

export default function ProjectCard({ project }) {
  const tilt = use3DTilt({ maxTilt: 4, perspective: 1100, scale: 1.012 });
  const { name, description, tags, live, repo, thumbnail } = project;
  return (
    <article ref={tilt} className="work-card">
      <a href={live || repo} target="_blank" rel="noreferrer" className="preview" aria-label={`Visit ${name}`}>
        {thumbnail ? <img src={thumbnail} alt={`${name} preview`} loading="lazy" width="896" height="560" /> : (
          <span className="repo-preview"><CodeXml size={36} />{name}</span>
        )}
      </a>
      <div className="details">
        <h3>{name}</h3>
        <p>{description}</p>
        <ul>{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <div className="destinations">
          <a href={live || repo} target="_blank" rel="noreferrer" aria-label={`View ${name} ${live ? "live" : "on GitHub"}`}>{live ? "View project" : "View on GitHub"} <ArrowUpRight size={17}/></a>
          {live && repo && <a href={repo} target="_blank" rel="noreferrer" aria-label={`${name} source on GitHub`}><CodeXml size={16}/> Source</a>}
        </div>
      </div>
    </article>
  );
}
