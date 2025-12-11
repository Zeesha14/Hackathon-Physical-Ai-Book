import React, { useState } from 'react';
import clsx from 'clsx';
import styles from './TechConcept.module.css';

// Component for displaying technical concepts with expandable details
const TechConcept = ({ title, summary, children, level = "info" }) => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  return (
    <div className={clsx('margin-bottom--lg', styles.techConcept, styles[`level-${level}`])}>
      <div className={styles.techConceptHeader} onClick={toggleExpanded}>
        <h4 className={styles.techConceptTitle}>{title}</h4>
        <span className={styles.techConceptToggle}>
          {expanded ? '▲' : '▼'}
        </span>
      </div>
      <div className={styles.techConceptSummary}>
        <p>{summary}</p>
      </div>
      {expanded && (
        <div className={styles.techConceptDetails}>
          {children}
        </div>
      )}
    </div>
  );
};

export default TechConcept;