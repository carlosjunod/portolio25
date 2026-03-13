import React from 'react';
import styles from './ExperienceCarousel.module.css';

interface CardBodyProps {
  responsibilities: string[];
}

const CardBody: React.FC<CardBodyProps> = ({ responsibilities }) => (
  <ul role="list" className={styles.cardBody}>
    {responsibilities.map((item, idx) => (
      <li key={idx} role="listitem" tabIndex={0} className={styles.listItem}>
        <svg width={12} height={12} aria-hidden="true" className={styles.bulletIcon}>
          <circle cx={6} cy={6} r={2} fill="#38bdf8" />
          <circle cx={6} cy={6} r={4.5} fill="none" stroke="#38bdf8" strokeWidth={0.5} opacity={0.25} />
        </svg>
        <p className={styles.itemText}>{item}</p>
      </li>
    ))}
  </ul>
);

export default CardBody;
