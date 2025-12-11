/**
 * Creating a sidebar enables you to:
 - create an ordered group of docs
 - render a sidebar for each doc of that group
 - provide next/previous navigation

 The sidebars can be generated from the filesystem, or explicitly defined here.

 Create as many sidebars as you want.
 */

module.exports = {
  // Physical AI Book sidebar structure - all completed chapters
  physicalAISidebar: [
    {
      type: 'category',
      label: 'Part 1 - Foundations of Physical AI',
      items: [
        'part-1-foundations/chapter-1-what-is-physical-ai',
        'part-1-foundations/chapter-2-humanoid-robotics-landscape',
        'part-1-foundations/chapter-3-setting-up-the-lab',
      ],
    },
    {
      type: 'category',
      label: 'Part 2 - Robotic System Control with ROS 2',
      items: [
        'part-2-module-1-ros/chapter-4-ros-2-architecture',
        'part-2-module-1-ros/chapter-5-building-ros-2-packages',
        'part-2-module-1-ros/chapter-6-urdf-for-humanoid-robots',
      ],
    },
    {
      type: 'category',
      label: 'Part 3 - Digital Twin Simulation',
      items: [
        'part-3-module-2-digital-twin/chapter-7-digital-twin-principles',
        'part-3-module-2-digital-twin/chapter-8-gazebo-for-humanoid-simulation',
        'part-3-module-2-digital-twin/chapter-9-unity-for-human-robot-interaction',
      ],
    },
    {
      type: 'category',
      label: 'Part 4 - AI-Powered Robot Control',
      items: [
        'part-4-module-3-ai-brain/chapter-10-introduction-to-isaac-sim',
        'part-4-module-3-ai-brain/chapter-11-isaac-ros-advanced-perception',
        'part-4-module-3-ai-brain/chapter-12-navigation-control',
      ],
    },
    {
      type: 'category',
      label: 'Part 5 - Voice and Language Control',
      items: [
        'part-5-module-4-vla/chapter-13-understanding-vla-robotics',
        'part-5-module-4-vla/chapter-14-voice-to-action-pipeline',
        'part-5-module-4-vla/chapter-15-natural-language-planning',
      ],
    },
    {
      type: 'category',
      label: 'Part 6 - Complete Autonomous System Integration',
      items: [
        'part-6-capstone/chapter-16-system-architecture-overview',
        'part-6-capstone/chapter-17-building-humanoid-digital-twin',
        'part-6-capstone/chapter-18-perception-planning-control-integration',
        'part-6-capstone/chapter-19-deploying-to-jetson',
      ],
    },
    {
      type: 'doc',
      id: 'bibliography',
      label: 'Bibliography',
    },
  ],
};
