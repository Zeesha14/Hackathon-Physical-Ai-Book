#!/usr/bin/env node

/**
 * Link Checker for Physical AI Book
 * Checks for broken links in markdown files
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');
const { URL } = require('url');

// Configuration
const DOCS_DIR = './docs';
const TIMEOUT = 10000; // 10 seconds

// Cache for already checked URLs to avoid duplicate requests
const checkedUrls = new Map();

// Function to check if a URL is accessible
function checkUrl(urlString) {
  return new Promise((resolve) => {
    // Check if we've already checked this URL
    if (checkedUrls.has(urlString)) {
      resolve(checkedUrls.get(urlString));
      return;
    }

    try {
      const url = new URL(urlString);
      const client = url.protocol === 'https:' ? https : http;

      const request = client.get(urlString, { timeout: TIMEOUT }, (response) => {
        const result = {
          url: urlString,
          status: response.statusCode,
          ok: response.statusCode >= 200 && response.statusCode < 400,
          message: `${response.statusCode} ${response.statusMessage || ''}`.trim()
        };

        checkedUrls.set(urlString, result);
        resolve(result);
      });

      request.on('error', (err) => {
        const result = {
          url: urlString,
          status: null,
          ok: false,
          message: err.message
        };

        checkedUrls.set(urlString, result);
        resolve(result);
      });

      request.on('timeout', () => {
        request.destroy();
        const result = {
          url: urlString,
          status: null,
          ok: false,
          message: 'Request timeout'
        };

        checkedUrls.set(urlString, result);
        resolve(result);
      });
    } catch (err) {
      const result = {
        url: urlString,
        status: null,
        ok: false,
        message: `Invalid URL: ${err.message}`
      };

      checkedUrls.set(urlString, result);
      resolve(result);
    }
  });
}

// Function to extract links from markdown content
function extractLinks(content) {
  const links = [];

  // Match [text](url) pattern
  const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match;
  while ((match = linkRegex.exec(content)) !== null) {
    const url = match[2].split('#')[0]; // Remove fragment identifier
    if (url.startsWith('http://') || url.startsWith('https://')) {
      links.push(url);
    }
  }

  // Match direct URLs (basic pattern)
  const urlRegex = /(https?:\/\/[^\s<>"{}|\\^`\[\]]+)/g;
  while ((match = urlRegex.exec(content)) !== null) {
    const url = match[1].split('#')[0]; // Remove fragment identifier
    if (!links.includes(url)) {
      links.push(url);
    }
  }

  return [...new Set(links)]; // Remove duplicates
}

// Function to check all links in a file
async function checkFileLinks(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const links = extractLinks(content);

  if (links.length === 0) {
    return { filePath, links: [] };
  }

  const results = await Promise.allSettled(links.map(url => checkUrl(url)));

  const linkResults = links.map((url, index) => {
    const result = results[index];
    return result.status === 'fulfilled' ? result.value : {
      url,
      status: null,
      ok: false,
      message: result.reason ? result.reason.message : 'Unknown error'
    };
  });

  return {
    filePath,
    links: linkResults
  };
}

// Function to walk through directory and find markdown files
function findMarkdownFiles(dir) {
  const files = [];
  const items = fs.readdirSync(dir);

  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      files.push(...findMarkdownFiles(fullPath));
    } else if (item.endsWith('.md') || item.endsWith('.mdx')) {
      // Skip files that are not chapters
      if (!item.includes('index') && !item.includes('README')) {
        files.push(fullPath);
      }
    }
  }

  return files;
}

// Main function to check all links
async function checkAllLinks() {
  console.log('🔍 Checking for broken links...\n');

  const markdownFiles = findMarkdownFiles(DOCS_DIR);
  const allResults = [];

  for (const file of markdownFiles) {
    console.log(`Checking: ${file}`);
    const fileResults = await checkFileLinks(file);
    allResults.push(fileResults);

    // Print broken links for this file
    const brokenLinks = fileResults.links.filter(link => !link.ok);
    if (brokenLinks.length > 0) {
      for (const link of brokenLinks) {
        console.log(`  ❌ ${link.url} - ${link.message}`);
      }
    } else if (fileResults.links.length > 0) {
      console.log(`  ✅ All ${fileResults.links.length} link(s) OK`);
    } else {
      console.log(`  ℹ️  No external links found`);
    }
    console.log('');
  }

  // Summary
  let totalLinks = 0;
  let brokenLinks = 0;

  for (const result of allResults) {
    totalLinks += result.links.length;
    brokenLinks += result.links.filter(link => !link.ok).length;
  }

  console.log('📊 Summary:');
  console.log(`Total files checked: ${allResults.length}`);
  console.log(`Total links found: ${totalLinks}`);
  console.log(`Broken links: ${brokenLinks}`);

  if (brokenLinks === 0) {
    console.log('🎉 No broken links found!');
    process.exit(0);
  } else {
    console.log(`⚠️  Found ${brokenLinks} broken link(s)`);
    process.exit(1);
  }
}

// Run link checker if this script is executed directly
if (require.main === module) {
  checkAllLinks().catch(err => {
    console.error('Error running link checker:', err);
    process.exit(1);
  });
}

module.exports = {
  checkUrl,
  extractLinks,
  checkFileLinks,
  findMarkdownFiles,
  checkAllLinks
};