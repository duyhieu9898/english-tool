import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  // Storybook has its own shell and must not generate the app service worker.
  viteFinal(config) {
    config.plugins = config.plugins?.flat().filter(
      plugin => !(plugin && "name" in plugin && plugin.name.startsWith("vite-plugin-pwa"))
    );
    return config;
  },
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-onboarding"
  ],
  "framework": "@storybook/react-vite"
};
export default config;