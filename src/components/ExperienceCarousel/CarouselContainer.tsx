import React, { useState } from 'react';
import styles from './ExperienceCarousel.module.css';
import ExperienceCard, { type Experience } from './ExperienceCard';

interface CarouselContainerProps {
  experiences: Experience[];
}

export default function CarouselContainer({ experiences }: CarouselContainerProps) {
  // First card open by default — all cards collapsible on all viewports
  const [openCardId, setOpenCardId] = useState<string | null>(experiences[0]?.id ?? null);

  const handleToggle = (id: string) => {
    setOpenCardId(openCardId === id ? null : id);
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.sectionTitle}>Work Experience</h2>
      <p className={styles.sectionSubtitle}>8+ years building for the web</p>
      <div className={styles.cardsContainer}>
        {experiences.map((experience) => (
          <ExperienceCard
            key={experience.id}
            {...experience}
            isOpen={openCardId === experience.id}
            onToggle={() => handleToggle(experience.id)}
          />
        ))}
      </div>
    </div>
  );
}
