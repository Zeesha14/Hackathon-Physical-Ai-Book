# Git Workflow for Physical AI Book

This document outlines the Git workflow and version control strategy for the Physical AI Book project.

## Branching Strategy

### Main Branch
- `main` branch contains the latest stable version of the book
- Only merge pull requests that have passed all validation checks
- Direct commits to main are not allowed
- Protected branch with required status checks

### Feature Branches
- Create feature branches for new content or updates
- Branch naming convention: `feature/chapter-X-topic` or `feature/user-story-X`
- Example: `feature/chapter-4-ros-architecture`, `feature/user-story-2-ros-control`

### Release Branches
- When preparing a major content update, create a release branch
- Format: `release/vX.Y.Z`
- Used for final review and validation before merging to main

## Commit Message Guidelines

### Format
Use the conventional commit format:
```
<type>: <description>

[optional body]

[optional footer(s)]
```

### Types
- `feat`: New chapter or major content addition
- `fix`: Corrections to existing content
- `docs`: Documentation updates (non-content)
- `style`: Formatting changes that don't affect meaning
- `refactor`: Content restructuring without functional changes
- `test`: Adding or modifying tests
- `chore`: Maintenance tasks

### Examples
```
feat: Add Chapter 4 on ROS 2 Architecture

docs: Update contribution guidelines

fix: Correct typo in Chapter 2

refactor: Restructure Chapter 3 for better flow
```

## Pull Request Process

### Creating Pull Requests
1. Ensure your branch is up-to-date with main
2. Run all validation checks locally:
   ```bash
   npm run validate:content
   npm run lint
   npm run check-links
   npm run test:code
   npm run build
   ```
3. Create a descriptive pull request with:
   - Clear title following commit message conventions
   - Detailed description of changes
   - Reference to relevant issue or user story
   - List of validation checks performed

### Review Process
- At least one review required before merging
- Reviewers check for:
  - Technical accuracy
  - Constitution compliance
  - Writing quality
  - Proper formatting
- Address all review comments before merging
- Ensure all CI checks pass

## Content Development Workflow

### 1. Planning Phase
- Identify the user story or chapter to work on
- Check the tasks in `specs/001-physical-ai-book/tasks.md`
- Create an issue if one doesn't exist

### 2. Development Phase
- Create a feature branch from main
- Make incremental commits with clear messages
- Follow the content templates and constitution requirements
- Run validation scripts regularly

### 3. Validation Phase
- Run all validation checks
- Ensure content meets word count requirements (500-1200 words per chapter)
- Verify all technical claims are fact-checked
- Test code examples if present

### 4. Review Phase
- Submit pull request with completed checklist
- Address reviewer feedback
- Ensure all automated checks pass

### 5. Merge Phase
- Merge only after all checks pass and review is complete
- Delete feature branch after merge
- Update main branch locally after merge

## File Organization

### Content Files
- Chapters: `docs/part-X-foundations/chapter-Y-title.md`
- Appendices: `docs/part-7-appendices/appendix-X-title.md`
- Process docs: `docs/process/doc-name.md`
- Templates: `templates/template-name.md`

### Configuration Files
- Docusaurus config: `docusaurus.config.js`
- Sidebar config: `sidebars.js`
- Validation scripts: `scripts/*.js`
- Test files: `tests/**/*.js`

## Handling Large Content Updates

### Multi-chapter Updates
- Create a feature branch for the entire section
- Make incremental commits for each chapter
- Consider breaking large PRs into logical sub-sections
- Coordinate with other contributors to avoid conflicts

### Content Migration
- When restructuring content, create backup branches
- Update all internal links and references
- Verify sidebar navigation still works correctly
- Test the build after migration

## Undoing Changes

### Local Changes
- To undo last commit: `git reset --soft HEAD~1`
- To discard changes: `git checkout -- <file>`
- To discard all changes: `git reset --hard HEAD`

### Shared Changes (with caution)
- Use `git revert` to create inverse commit
- Never force push to main branch
- Coordinate with team before reverting shared changes

## Best Practices

### 1. Regular Sync
- Keep your feature branch updated with main
- Fetch and rebase regularly: `git pull --rebase origin main`

### 2. Small, Focused Commits
- Each commit should address a single concern
- Write clear, descriptive commit messages
- Include issue numbers when relevant: `feat: Add Chapter 4 (#123)`

### 3. Validation First
- Run validation scripts before committing
- Ensure the build passes before pushing
- Test content locally when possible

### 4. Clean History
- Use interactive rebase to clean up commit history if needed
- Squash related commits into logical units
- Ensure main branch history remains clean and linear

## Emergency Procedures

### If Build Fails in Main
1. Identify the problematic commit
2. Create a hotfix branch from the last known good commit
3. Revert the problematic changes
4. Submit PR with high priority review

### If Content is Incorrect
1. Submit immediate fix as hotfix branch
2. Follow expedited review process
3. Deploy as quickly as possible after validation

This workflow ensures consistent, high-quality content development while maintaining the integrity of the main branch and enabling collaborative development.