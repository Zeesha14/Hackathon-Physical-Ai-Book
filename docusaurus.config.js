const lightCodeTheme = require('prism-react-renderer/themes/github');
const darkCodeTheme = require('prism-react-renderer/themes/dracula');

// With JSDoc @type annotations, IDEs can provide config autocompletion
/** @type {import('@docusaurus/types').DocusaurusConfig} */
(module.exports = {
  title: 'Physical AI Book',
  tagline: 'A comprehensive guide to Physical AI, Robotics, and Autonomous Systems',
  url: 'https://your-username.github.io', // Change this to your GitHub Pages URL
  baseUrl: '/physical-ai-book/', // Change this to match your repository name
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/favicon.ico',
  organizationName: 'your-username', // Change this to your GitHub username
  projectName: 'physical-ai-book', // Change this to your repository name
  trailingSlash: false, // Better for SEO
  // Even better, you can also create a simple standalone static html file by copying the following,
  // and then remove the "metadatas" key from the field.
  // For extra SEO goodness, consider adding:
  // - A sitemap.xml
  // - A robots.txt
  // - Structured data (JSON-LD) for rich snippets

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          editUrl: 'https://github.com/your-username/physical-ai-book/edit/main/',
          // routeBasePath: '/', // Serve the docs at the site's root - commented out to use default /docs
        },
        blog: {
          showReadingTime: true,
          // Please change this to your repo.
          editUrl:
            'https://github.com/your-username/physical-ai-book/edit/main/blog/',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'Physical AI Book',
        logo: {
          alt: 'Physical AI Book Logo',
          src: 'img/logo.svg',
        },
        items: [
          {
            type: 'doc',
            docId: 'part-1-foundations/chapter-1-what-is-physical-ai',
            position: 'left',
            label: 'Read Book',
          },
          {to: '/docs/bibliography', label: 'Bibliography', position: 'left'},
          {to: '/blog', label: 'Blog', position: 'left'},
          {
            href: 'https://github.com/your-username/physical-ai-book',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Chapters',
            items: [
              {
                label: 'What is Physical AI?',
                to: '/docs/part-1-foundations/chapter-1-what-is-physical-ai',
              },
              {
                label: 'Humanoid Robotics Landscape',
                to: '/docs/part-1-foundations/chapter-2-humanoid-robotics-landscape',
              },
              {
                label: 'Setting Up the Lab',
                to: '/docs/part-1-foundations/chapter-3-setting-up-the-lab',
              },
            ],
          },
          {
            title: 'Resources',
            items: [
              {
                label: 'Docusaurus',
                href: 'https://docusaurus.io',
              },
              {
                label: 'ROS 2 Documentation',
                href: 'https://docs.ros.org/en/humble/',
              },
              {
                label: 'NVIDIA Isaac',
                href: 'https://developer.nvidia.com/isaac',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/your-username/physical-ai-book',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Physical AI Book. Built with Docusaurus.`,
      },
      metadata: [
        {name: 'keywords', content: 'physical ai, robotics, artificial intelligence, humanoid robots, digital twin, ROS 2, NVIDIA Isaac, VLA systems, autonomous systems, machine learning'},
        {name: 'author', content: 'Physical AI Book Contributors'},
        {name: 'og:title', content: 'Physical AI Book: A Comprehensive Guide to Robotics and Autonomous Systems'},
        {name: 'og:description', content: 'Learn about Physical AI, robotics, and autonomous systems with practical examples and expert insights'},
        {name: 'og:type', content: 'website'},
        {name: 'og:url', content: 'https://your-username.github.io/physical-ai-book/'},
        {name: 'twitter:card', content: 'summary_large_image'},
        {name: 'twitter:title', content: 'Physical AI Book'},
        {name: 'twitter:description', content: 'A comprehensive guide to Physical AI, Robotics, and Autonomous Systems'},
      ],
      image: 'img/physical-ai-book-social-card.jpg', // This image should be created for social sharing
      navbar: {
        title: 'Physical AI Book',
        logo: {
          alt: 'Physical AI Book Logo',
          src: 'img/logo.svg',
        },
        items: [
          {
            type: 'doc',
            docId: 'part-1-foundations/chapter-1-what-is-physical-ai',
            position: 'left',
            label: 'Read Book',
          },
          {to: '/docs/bibliography', label: 'Bibliography', position: 'left'},
          {to: '/blog', label: 'Blog', position: 'left'},
          {
            href: 'https://github.com/your-username/physical-ai-book',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Chapters',
            items: [
              {
                label: 'What is Physical AI?',
                to: '/docs/part-1-foundations/chapter-1-what-is-physical-ai',
              },
              {
                label: 'Humanoid Robotics Landscape',
                to: '/docs/part-1-foundations/chapter-2-humanoid-robotics-landscape',
              },
              {
                label: 'Setting Up the Lab',
                to: '/docs/part-1-foundations/chapter-3-setting-up-the-lab',
              },
            ],
          },
          {
            title: 'Resources',
            items: [
              {
                label: 'Docusaurus',
                href: 'https://docusaurus.io',
              },
              {
                label: 'ROS 2 Documentation',
                href: 'https://docs.ros.org/en/humble/',
              },
              {
                label: 'NVIDIA Isaac',
                href: 'https://developer.nvidia.com/isaac',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'GitHub',
                href: 'https://github.com/your-username/physical-ai-book',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Physical AI Book. Built with Docusaurus.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
    }),
});
