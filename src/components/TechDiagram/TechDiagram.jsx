import React from 'react';
import clsx from 'clsx';
import styles from './TechDiagram.module.css';

// Component for displaying technical diagrams and illustrations
const TechDiagram = ({ title, description, children, type = "diagram" }) => {
  return (
    <div className={clsx('margin-bottom--lg', styles.techDiagram)}>
      <div className={styles.techDiagramHeader}>
        <h4 className={styles.techDiagramTitle}>{title}</h4>
      </div>
      <div className={styles.techDiagramContent}>
        <div className={styles.techDiagramVisual}>
          {children}
        </div>
        <div className={styles.techDiagramDescription}>
          <h5>Description:</h5>
          <p>{description}</p>
        </div>
      </div>
      <div className={clsx(styles.techDiagramType, styles[type])}>
        {type.charAt(0).toUpperCase() + type.slice(1)}
      </div>
    </div>
  );
};

export default TechDiagram;