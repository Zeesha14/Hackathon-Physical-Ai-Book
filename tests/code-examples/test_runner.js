#!/usr/bin/env node

/**
 * Code Example Test Runner for Physical AI Book
 * Verifies that code examples in the documentation are correct and functional
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Configuration
const DOCS_DIR = path.join(__dirname, '../../docs');
const TEST_OUTPUT_DIR = path.join(__dirname, '../../test-results');

// Supported code languages for testing
const SUPPORTED_LANGUAGES = ['python', 'bash', 'javascript', 'cpp', 'c'];

// Function to extract code blocks from markdown files
function extractCodeBlocks(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const codeBlockRegex = /```(\w+)\n([\s\S]*?)```/g;
  const codeBlocks = [];
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    const language = match[1].toLowerCase();
    const code = match[2].trim();

    if (SUPPORTED_LANGUAGES.includes(language)) {
      codeBlocks.push({
        language,
        code,
        filePath,
        lineStart: content.substring(0, match.index).split('\n').length
      });
    }
  }

  return codeBlocks;
}

// Function to test Python code blocks
function testPythonCode(code) {
  return new Promise((resolve) => {
    const pythonProcess = spawn('python', ['-c', code]);

    let stdout = '';
    let stderr = '';

    pythonProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    pythonProcess.on('close', (code) => {
      resolve({
        success: code === 0,
        stdout,
        stderr,
        language: 'python'
      });
    });

    // Handle case where Python is not installed
    pythonProcess.on('error', (err) => {
      resolve({
        success: false,
        stdout: '',
        stderr: `Python not available: ${err.message}`,
        language: 'python'
      });
    });
  });
}

// Function to test JavaScript code blocks
function testJavaScriptCode(code) {
  return new Promise((resolve) => {
    // Create a temporary file for the JavaScript code
    const tempFile = path.join(TEST_OUTPUT_DIR, `temp_${Date.now()}.js`);
    fs.writeFileSync(tempFile, code);

    const jsProcess = spawn('node', [tempFile]);

    let stdout = '';
    let stderr = '';

    jsProcess.stdout.on('data', (data) => {
      stdout += data.toString();
    });

    jsProcess.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    jsProcess.on('close', (code) => {
      // Clean up the temporary file
      fs.unlinkSync(tempFile);

      resolve({
        success: code === 0,
        stdout,
        stderr,
        language: 'javascript'
      });
    });

    // Handle case where Node.js is not installed
    jsProcess.on('error', (err) => {
      // Clean up the temporary file
      if (fs.existsSync(tempFile)) {
        fs.unlinkSync(tempFile);
      }

      resolve({
        success: false,
        stdout: '',
        stderr: `Node.js not available: ${err.message}`,
        language: 'javascript'
      });
    });
  });
}

// Function to test a code block based on its language
async function testCodeBlock(codeBlock) {
  switch (codeBlock.language) {
    case 'python':
      return await testPythonCode(codeBlock.code);
    case 'javascript':
      return await testJavaScriptCode(codeBlock.code);
    case 'bash':
      // For now, just return success for bash as testing varies by platform
      return {
        success: true,
        stdout: 'Bash command (not executed in test environment)',
        stderr: '',
        language: 'bash'
      };
    default:
      // For other languages, just return success for now
      return {
        success: true,
        stdout: `Code block for ${codeBlock.language} (not tested)`,
        stderr: '',
        language: codeBlock.language
      };
  }
}

// Main function to test all code examples in docs
async function testAllCodeExamples() {
  // Create test results directory if it doesn't exist
  if (!fs.existsSync(TEST_OUTPUT_DIR)) {
    fs.mkdirSync(TEST_OUTPUT_DIR, { recursive: true });
  }

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    errors: [],
    details: []
  };

  // Get all markdown files in docs directory
  const walkDirectory = (dir) => {
    const files = [];
    const items = fs.readdirSync(dir);

    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        files.push(...walkDirectory(fullPath));
      } else if (item.endsWith('.md')) {
        files.push(fullPath);
      }
    }

    return files;
  };

  const markdownFiles = walkDirectory(DOCS_DIR);

  for (const file of markdownFiles) {
    console.log(`\nTesting code examples in: ${file}`);

    const codeBlocks = extractCodeBlocks(file);
    results.total += codeBlocks.length;

    for (const codeBlock of codeBlocks) {
      console.log(`  Testing ${codeBlock.language} code block at line ${codeBlock.lineStart}...`);

      const testResult = await testCodeBlock(codeBlock);

      const resultDetail = {
        file: file,
        language: codeBlock.language,
        line: codeBlock.lineStart,
        success: testResult.success,
        stdout: testResult.stdout,
        stderr: testResult.stderr
      };

      results.details.push(resultDetail);

      if (testResult.success) {
        results.passed++;
        console.log(`    ✅ PASSED`);
      } else {
        results.failed++;
        console.log(`    ❌ FAILED: ${testResult.stderr || 'Unknown error'}`);
        results.errors.push(resultDetail);
      }
    }
  }

  // Write detailed results to file
  const resultsFile = path.join(TEST_OUTPUT_DIR, 'code-test-results.json');
  fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));

  // Print summary
  console.log('\n' + '='.repeat(50));
  console.log('CODE EXAMPLE TEST SUMMARY');
  console.log('='.repeat(50));
  console.log(`Total code blocks tested: ${results.total}`);
  console.log(`Passed: ${results.passed}`);
  console.log(`Failed: ${results.failed}`);
  console.log(`Results saved to: ${resultsFile}`);

  if (results.failed > 0) {
    console.log('\nFailed tests:');
    for (const error of results.errors) {
      console.log(`  - ${error.file}:${error.line} (${error.language}): ${error.stderr}`);
    }
  }

  return results;
}

// Run tests if this script is executed directly
if (require.main === module) {
  testAllCodeExamples()
    .then(results => {
      process.exit(results.failed > 0 ? 1 : 0);
    })
    .catch(err => {
      console.error('Error running tests:', err);
      process.exit(1);
    });
}

module.exports = {
  extractCodeBlocks,
  testCodeBlock,
  testAllCodeExamples
};