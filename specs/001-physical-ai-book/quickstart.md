# Quickstart Guide: Physical AI Book Development

## Prerequisites

Before you begin developing the Physical AI book, ensure you have the following installed:

- **Node.js**: Version 18.x or higher
- **npm** or **yarn**: Package manager
- **Git**: Version control system
- **A modern text editor** (VS Code recommended)
- **Python 3.x**: For testing robotics code examples
- **Docker**: For isolated testing environments (optional but recommended)

## Setting Up the Development Environment

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-name>
```

### 2. Install Docusaurus Dependencies

```bash
npm install
# or
yarn install
```

### 3. Verify Installation

```bash
npm run start
# or
yarn start
```

This will start the development server and open the site in your browser at `http://localhost:3000`.

## Creating Book Content

### 1. Content Structure

Content is organized in the `docs/` directory following this structure:

```
docs/
├── part-1-foundations/
├── part-2-module-1-ros/
├── part-3-module-2-digital-twin/
├── part-4-module-3-ai-brain/
├── part-5-module-4-vla/
├── part-6-capstone/
└── part-7-appendices/
```

### 2. Creating a New Chapter

To create a new chapter, create a new Markdown file in the appropriate part directory:

```bash
# Example: Creating Chapter 4 in Part 2
touch docs/part-2-module-1-ros/chapter-4-ros-2-architecture.md
```

### 3. Chapter Template

Use this template for new chapters:

```markdown
---
title: Chapter Title
description: Brief description of the chapter content
tags: [tag1, tag2, tag3]
sidebar_position: X
---

# Chapter Title

## Learning Objectives

- Objective 1
- Objective 2
- Objective 3

## Prerequisites

- Prerequisite knowledge/skills needed

## Content

Your chapter content here...

## Code Examples

```python
# Example code block
def example_function():
    return "Hello, Physical AI!"
```

## Summary

Key takeaways from the chapter.

## Next Steps

What readers should do next or what chapter to read.
```

## Testing Code Examples

### 1. Isolated Testing Environment

Use Docker to create isolated environments for testing code examples:

```bash
# Create a test environment for ROS 2 examples
docker run -it --rm osrf/ros:humble-desktop
```

### 2. Verification Process

Before including any code example in the book:

1. Test the code in an isolated environment
2. Verify expected output matches documentation
3. Update the verification status in the code example metadata
4. Document any prerequisites needed for the example

## Building and Deploying

### 1. Local Build

```bash
npm run build
# or
yarn build
```

### 2. Preview Build

```bash
npm run serve
# or
yarn serve
```

### 3. GitHub Pages Deployment

The site is automatically deployed to GitHub Pages when changes are merged to the main branch. Ensure all quality gates pass before merging.

## Quality Validation

### 1. Content Validation

Run the validation script to check for issues:

```bash
# Check for broken links
npm run check-links

# Lint markdown files
npx markdownlint docs/**/*.md

# Check for APA citation format
# (Custom script to be implemented)
```

### 2. Constitution Compliance

Ensure all content meets the following standards:

- **Technical Accuracy**: Verify against official documentation
- **Beginner-Friendly**: Use simple language and clear examples
- **Reproducible Examples**: Test all code examples
- **Original Content**: Properly cite all external sources
- **Length Requirements**: 500-1200 words per chapter

## Adding Media Assets

### 1. Image Guidelines

- Format: SVG for diagrams, PNG for screenshots
- Place in `static/img/` directory
- Optimize for web delivery
- Provide alt text for accessibility

### 2. Referencing Images

```markdown
![Alt text for the image](/img/image-name.svg)
```

## Versioning and Updates

### 1. Git Workflow

- Create feature branches for new content: `git checkout -b part-1-chapter-2`
- Use descriptive commit messages following conventional commits
- Submit pull requests for review before merging

### 2. Release Process

1. Tag releases with semantic versioning: `git tag v1.0.0`
2. Update version in `docusaurus.config.js`
3. Create GitHub release with changelog

## Troubleshooting

### Common Issues

1. **Build fails with "Module not found" errors**
   - Run `npm install` to ensure all dependencies are installed

2. **Local server doesn't reflect changes**
   - Restart the development server with `npm run start`

3. **Images not displaying**
   - Ensure images are in the `static/` directory
   - Check that file paths are correct and case-sensitive

### Getting Help

- Check the official Docusaurus documentation
- Review the project's issue tracker
- Reach out to the development team