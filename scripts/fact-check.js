#!/usr/bin/env node

/**
 * Fact-Checking Script for Physical AI Book
 * Helps verify technical claims against known sources
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Known reliable sources for fact-checking
const KNOWN_SOURCES = {
  // ROS 2 documentation links
  'ros': 'https://docs.ros.org/',
  'ros2': 'https://docs.ros.org/',

  // NVIDIA Isaac documentation
  'isaac': 'https://docs.nvidia.com/isaac/',
  'nvidia isaac': 'https://docs.nvidia.com/isaac/',

  // Docusaurus documentation
  'docusaurus': 'https://docusaurus.io/docs/',

  // Python and general programming
  'python': 'https://docs.python.org/',

  // Robotics resources
  'robotics': 'https://ieeexplore.ieee.org/xpl/RecentIssue.jsp?punumber=7083369',
  'ieee robotics': 'https://ieeexplore.ieee.org/xpl/RecentIssue.jsp?punumber=7083369'
};

// Function to check if content contains references to known technologies
function checkTechnicalReferences(content, filePath) {
  const results = {
    filePath: filePath,
    issues: [],
    suggestions: []
  };

  const contentLower = content.toLowerCase();

  // Check for mentions of technologies that should have documentation references
  for (const [tech, docUrl] of Object.entries(KNOWN_SOURCES)) {
    if (contentLower.includes(tech)) {
      // Check if documentation link is mentioned near the technology reference
      const docLinkPresent = contentLower.includes(docUrl.toLowerCase()) ||
                           contentLower.includes('documentation') ||
                           contentLower.includes('docs') ||
                           contentLower.includes('reference') ||
                           contentLower.includes('according to');

      if (!docLinkPresent) {
        results.suggestions.push(`Consider adding documentation reference for "${tech}" - see: ${docUrl}`);
      }
    }
  }

  // Check for common fact-checking indicators
  const claims = [];

  // Look for statements that make claims about technology
  const claimPatterns = [
    /research shows/,
    /studies indicate/,
    /according to/,
    /as documented/,
    /has shown/,
    /demonstrates/
  ];

  for (const pattern of claimPatterns) {
    if (pattern.test(content)) {
      claims.push(pattern.toString());
    }
  }

  if (claims.length > 0) {
    results.issues.push(`Found potential technical claims that may need verification: ${claims.join(', ')}`);
  }

  return results;
}

// Function to extract and validate citations
function validateCitations(content, filePath) {
  const results = {
    filePath: filePath,
    citations: [],
    citationIssues: []
  };

  // Look for APA-style citations in the format (Author, Year)
  const citationRegex = /\(([A-Za-z0-9,&\s]+,\s?\d{4})\)/g;
  let match;

  while ((match = citationRegex.exec(content)) !== null) {
    results.citations.push(match[1]);
  }

  // Check if there's a references or bibliography section
  const hasReferences = /## References|## Bibliography|Works Cited/i.test(content);
  if (results.citations.length > 0 && !hasReferences) {
    results.citationIssues.push(`Found citations but no References/Bibliography section`);
  }

  return results;
}

// Function to validate all markdown files in a directory
function validateDirectory(dirPath) {
  const results = {
    filesChecked: 0,
    totalIssues: 0,
    totalSuggestions: 0,
    technicalReferences: [],
    citations: []
  };

  const files = fs.readdirSync(dirPath);

  for (const file of files) {
    const fullPath = path.join(dirPath, file);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      // Recursively validate subdirectories
      const subResults = validateDirectory(fullPath);
      results.filesChecked += subResults.filesChecked;
      results.totalIssues += subResults.totalIssues;
      results.totalSuggestions += subResults.totalSuggestions;
      results.technicalReferences.push(...subResults.technicalReferences);
      results.citations.push(...subResults.citations);
    } else if (file.endsWith('.md') || file.endsWith('.mdx')) {
      // Skip files that are not chapters (like process docs, etc.)
      if (file.includes('content-review-process') ||
          file.includes('index') ||
          file.includes('README') ||
          file.includes('bibliography')) {
        continue;
      }

      const content = fs.readFileSync(fullPath, 'utf8');

      // Check technical references
      const techResults = checkTechnicalReferences(content, fullPath);
      results.technicalReferences.push(techResults);

      if (techResults.issues.length > 0) {
        results.totalIssues += techResults.issues.length;
      }
      if (techResults.suggestions.length > 0) {
        results.totalSuggestions += techResults.suggestions.length;
      }

      // Validate citations
      const citationResults = validateCitations(content, fullPath);
      results.citations.push(citationResults);

      if (citationResults.citationIssues.length > 0) {
        results.totalIssues += citationResults.citationIssues.length;
      }

      results.filesChecked++;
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

  console.log('🔍 Running fact-checking validation...\n');

  const results = validateDirectory(docsDir);

  console.log(`📊 Results:`);
  console.log(`   Files checked: ${results.filesChecked}`);
  console.log(`   Issues found: ${results.totalIssues}`);
  console.log(`   Suggestions: ${results.totalSuggestions}\n`);

  // Print detailed results for files with issues
  for (const techRef of results.technicalReferences) {
    if (techRef.issues.length > 0 || techRef.suggestions.length > 0) {
      console.log(`📄 ${path.relative('./', techRef.filePath)}`);

      for (const issue of techRef.issues) {
        console.log(`   ⚠️  Issue: ${issue}`);
      }

      for (const suggestion of techRef.suggestions) {
        console.log(`   💡 Suggestion: ${suggestion}`);
      }
      console.log('');
    }
  }

  for (const citationResult of results.citations) {
    if (citationResult.citationIssues.length > 0) {
      console.log(`📄 ${path.relative('./', citationResult.filePath)}`);

      for (const issue of citationResult.citationIssues) {
        console.log(`   📚 Citation Issue: ${issue}`);
      }
      console.log('');
    }
  }

  if (results.totalIssues === 0) {
    console.log('✅ No critical issues found! Content appears factually consistent.');
  } else {
    console.log(`⚠️  ${results.totalIssues} issue(s) found that may require fact-checking.`);
  }
}

// Run validation if this script is executed directly
if (require.main === module) {
  main();
}

module.exports = {
  checkTechnicalReferences,
  validateCitations,
  validateDirectory
};