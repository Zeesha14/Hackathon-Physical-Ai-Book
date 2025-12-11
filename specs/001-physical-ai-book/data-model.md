# Data Model: Physical AI Book

## Core Entities

### Book
- **Name**: Physical AI Book
- **Description**: Comprehensive educational resource covering Physical AI fundamentals through advanced implementation
- **Attributes**:
  - title: string
  - version: string
  - creationDate: date
  - lastUpdated: date
  - parts: array<BookPart>
  - status: enum(DRAFT, REVIEW, PUBLISHED)

### BookPart
- **Description**: Major section of the book containing multiple chapters
- **Attributes**:
  - id: string
  - title: string
  - description: string
  - chapters: array<Chapter>
  - order: integer
  - status: enum(IN_PROGRESS, COMPLETE)

### Chapter
- **Description**: Individual chapter within a book part
- **Attributes**:
  - id: string
  - title: string
  - content: string (Markdown/MDX)
  - wordCount: integer (500-1200)
  - partId: string
  - order: integer
  - objectives: array<string>
  - prerequisites: array<string>
  - status: enum(DRAFT, REVIEW, COMPLETE)
  - estimatedReadingTime: integer (minutes)

### CodeExample
- **Description**: Executable code snippet with verification status
- **Attributes**:
  - id: string
  - title: string
  - code: string
  - language: string
  - description: string
  - chapterId: string
  - verificationStatus: enum(NOT_TESTED, VERIFIED, NEEDS_UPDATE)
  - expectedOutput: string
  - setupInstructions: string

### ResearchSource
- **Description**: Credible source used for fact verification
- **Attributes**:
  - id: string
  - title: string
  - url: string
  - authors: array<string>
  - publicationDate: date
  - publisher: string
  - apaCitation: string
  - verificationStatus: enum(VERIFIED, UNVERIFIED)
  - topics: array<string>

### MediaAsset
- **Description**: Supporting images, diagrams, or videos
- **Attributes**:
  - id: string
  - filename: string
  - type: enum(IMAGE, VIDEO, DIAGRAM)
  - format: string (svg, png, jpg, mp4, etc.)
  - description: string
  - chapterId: string
  - altText: string

## Relationships

- Book **1-to-many** BookPart (a book contains multiple parts)
- BookPart **1-to-many** Chapter (a part contains multiple chapters)
- Chapter **1-to-many** CodeExample (a chapter may contain multiple code examples)
- Chapter **1-to-many** MediaAsset (a chapter may contain multiple media assets)
- ResearchSource **many-to-many** Chapter (sources may be referenced by multiple chapters)

## Validation Rules

### Book
- Must have at least 1 BookPart
- All BookParts must be complete before Book status can be COMPLETE
- Title cannot be empty

### BookPart
- Must have at least 1 Chapter
- Order must be unique within Book
- Title cannot be empty

### Chapter
- Word count must be between 500 and 1200
- Estimated reading time should be 5-15 minutes
- Must have at least 1 objective
- Title cannot be empty
- Content must follow Docusaurus MDX format

### CodeExample
- Code must be syntactically valid in specified language
- Verification status must be updated after testing
- Setup instructions must be provided if required

### ResearchSource
- APA citation must follow proper format
- Verification status must be updated after fact-checking
- URL must be accessible

### MediaAsset
- File format must be supported by Docusaurus (SVG/PNG for diagrams)
- Alt text must be provided for accessibility
- File size should be optimized for web delivery