import React from 'react';
import clsx from 'clsx';
import styles from './CodeExample.module.css';

// Component for displaying code examples with explanations
const CodeExample = ({ children, title, explanation, language = "python" }) => {
  return (
    <div className={clsx('margin-bottom--lg', styles.codeExample)}>
      <div className={styles.codeExampleHeader}>
        <h4 className={styles.codeExampleTitle}>{title}</h4>
      </div>
      <div className={styles.codeExampleContent}>
        <div className={styles.codeExampleCode}>
          <pre>
            <code className={`language-${language}`}>
              {children}
            </code>
          </pre>
        </div>
        <div className={styles.codeExampleExplanation}>
          <h5>Explanation:</h5>
          <p>{explanation}</p>
        </div>
      </div>
    </div>
  );
};

export default CodeExample;