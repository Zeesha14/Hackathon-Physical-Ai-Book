#!/usr/bin/env node

/**
 * Content Validation Script for Physical AI Book
 * Validates that content meets constitution requirements
 */

const fs = require('fs');
const path = require('path');

// Constitution requirements to validate
const constitutionRequirements = {
  technicalAccuracy: true,
  beginnerFriendly: true,
  consistentStructure: true,
  reproducibility: true,
  originalContent: true,
  formatStandards: true
};

// Word count range for chapters
const MIN_WORDS = 500;
const MAX_WORDS = 1200;

// Function to count words in a string
function countWords(text) {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

// Function to validate a single markdown file
function validateFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const results = {
    filePath: filePath,
    errors: [],
    warnings: [],
    wordCount: 0
  };

  // Check word count
  const wordCount = countWords(content);
  results.wordCount = wordCount;

  if (wordCount < MIN_WORDS || wordCount > MAX_WORDS) {
    results.errors.push(`Word count (${wordCount}) is outside the required range (${MIN_WORDS}-${MAX_WORDS})`);
  }

  // Check for beginner-friendly explanations (look for specific patterns)
  const hasBeginnerFriendly = /beginner-friendly|for beginners|simple explanation|analogy|analogy to|like a|think of|as an example/i.test(content);
  if (!hasBeginnerFriendly) {
    results.warnings.push('Content may lack beginner-friendly explanations or analogies');
  }

  // Check for fact-checking mentions
  const hasFactChecking = /fact-check|verify|validation|research|citation|reference|source|according to|studies show|research shows/i.test(content);
  if (!hasFactChecking) {
    results.warnings.push('Content may lack fact-checking or verification statements');
  }

  // Check for technical accuracy indicators
  const hasTechnicalContent = /code|function|implementation|technical|algorithm|framework|library|api|configuration|setup|install|command|parameter|configuration|parameter|method|class|object|variable|syntax/i.test(content);
  if (!hasTechnicalContent) {
    results.warnings.push('Content may lack technical details');
  }

  // Check for proper headers structure
  const hasLearningObjectives = /## Learning Objectives/i.test(content);
  if (!hasLearningObjectives) {
    results.errors.push('Content is missing "Learning Objectives" section');
  }

  // Check for summary section
  const hasSummary = /## Summary|## Conclusion/i.test(content);
  if (!hasSummary) {
    results.errors.push('Content is missing "Summary" or "Conclusion" section');
  }

  // Check for proper frontmatter
  const hasFrontmatter = content.startsWith('---');
  if (!hasFrontmatter) {
    results.errors.push('Content is missing proper frontmatter (YAML header)');
  } else {
    // Check if frontmatter is properly closed
    const frontmatterEnd = content.indexOf('---', 3);
    if (frontmatterEnd === -1) {
      results.errors.push('Frontmatter is not properly closed');
    }
  }

  return results;
}

// Function to validate all markdown files in a directory
function validateDirectory(dirPath) {
  const results = [];

  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // Recursively validate subdirectories
      results.push(...validateDirectory(fullPath));
    } else if ((file.endsWith('.md') || file.endsWith('.mdx')) &&
               // Skip files that are not chapters (like bibliography, index, etc.)
               !file.includes('bibliography') &&
               !file.includes('index') &&
               !file.includes('README') &&
               !fullPath.includes('process')) {
      // Validate markdown files that appear to be chapters
      results.push(validateFile(fullPath));
    }
  }

  return results;
}

// Main execution
function main() {
  const docsDir = './docs';

  if (!fs.existsSync(docsDir)) {
    console.error(`Directory ${docsDir} does not exist`);
    process.exit(1);
  }

  const results = validateDirectory(docsDir);

  let totalErrors = 0;
  let totalWarnings = 0;

  for (const result of results) {
    if (result.errors.length > 0 || result.warnings.length > 0) {
      console.log(`\nValidation results for: ${result.filePath}`);
      console.log(`Word count: ${result.wordCount}`);

      for (const error of result.errors) {
        console.error(`  ERROR: ${error}`);
      }

      for (const warning of result.warnings) {
        console.warn(`  WARNING: ${warning}`);
      }

      totalErrors += result.errors.length;
      totalWarnings += result.warnings.length;
    }
  }

  console.log(`\nValidation complete:`);
  console.log(`Total files checked: ${results.length}`);
  console.log(`Total errors: ${totalErrors}`);
  console.log(`Total warnings: ${totalWarnings}`);

  // Check if there are any errors
  if (totalErrors > 0) {
    console.log('\n❌ Content validation failed due to errors. Please fix the issues before proceeding.');
    process.exit(1);
  } else if (totalWarnings > 0) {
    console.log('\n⚠️  Content validation completed with warnings. Consider addressing the warnings.');
    process.exit(0);
  } else {
    console.log('\n✅ All content is compliant with the constitution requirements!');
    process.exit(0);
  }
}

// Run validation if this script is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  validateFile,
  validateDirectory,
  countWords,
  MIN_WORDS,
  MAX_WORDS
};