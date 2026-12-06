import ContentSection from '../components/sections/ContentSection.jsx';
import ProjectCard from '../components/sections/ProjectCard.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { useApp } from '../context/AppContext.jsx';
import { getProjects } from '../data/projects.js';

export function ProjectsPage() {
  const { lang, t } = useApp();
  const projects = getProjects(lang);

  return (
    <ContentSection
      id="projects"
      kicker={t.sections.projects.name}
      title={t.sections.projects.title}
      description={t.sections.projects.description}
      className="pt-12"
    >
      <div className="grid gap-6 md:grid-cols-3">
        {projects.map((project, idx) => (
          <Reveal key={project.id} delay={idx * 60}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </ContentSection>
  );
}

export default ProjectsPage;
