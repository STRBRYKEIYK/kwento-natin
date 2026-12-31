import { useExperience } from '../context/ExperienceProvider.jsx';

export function AccessibilityManager() {
  const { announcement } = useExperience();

  return (
    <>
      <a className="ny27-skip-link" href="#ny27-main">
        Skip to story content
      </a>
      <div className="ny27-sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </>
  );
}
