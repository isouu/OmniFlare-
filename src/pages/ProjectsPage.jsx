import ContentSection from '../components/sections/ContentSection.jsx';
import ProjectsShowcase from '../components/sections/ProjectsShowcase.jsx';
import { useApp } from '../context/AppContext.jsx';

export function ProjectsPage() {
  const { t } = useApp();

  return (
    <ContentSection
      id="projects"
      kicker={t.sections.projects.name}
      title={t.sections.projects.title}
      description={t.sections.projects.description}
      className="pt-12"
    >
      <ProjectsShowcase />
    </ContentSection>
  );
}

export default ProjectsPage;
