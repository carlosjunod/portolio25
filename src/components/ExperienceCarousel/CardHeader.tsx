import React from 'react';
import styles from './ExperienceCarousel.module.css';

interface CardHeaderProps {
  companyLogo: string;
  alt: string;
  companyName: string;
  position: string;
  dateRange: string;
  isOpen: boolean;
}

const CardHeader: React.FC<CardHeaderProps> = ({
  companyLogo,
  alt,
  companyName,
  position,
  dateRange,
  isOpen,
}) => (
  <div className={styles.cardHeader} tabIndex={0}>
    <img src={companyLogo} alt={alt} />
    <div className={styles.headerTopRow}>
      <div className={styles.titleRow}>
        <h3 className={styles.companyName}>{companyName}</h3>
        <div className={styles.dateChip}>
          <span>{dateRange}</span>
        </div>
      </div>
      <p className={styles.position}>{position}</p>
    </div>
  </div>
);

export default CardHeader;
