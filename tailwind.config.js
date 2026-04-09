/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{html,ts}',
  ],
  theme: {
    extend: {
      colors: {
        // 大地色系 - Warm Earth
        // 背景色
        'earth-bg': '#faf8f5',      // 米白色 - 页面背景
        'earth-card': '#f5f1e8',    // 浅米色 - 卡片背景
        'earth-element': '#ebe4d6', // 浅驼色 - 元素背景

        // 文本色
        'earth-text': '#2c2620',    // 深褐 - 主要文本
        'earth-text-secondary': '#5c5045', // 棕色 - 次要文本
        'earth-text-muted': '#9a8a7a',    // 灰褐 - 占位符

        // 主题色 - 温暖的棕色
        'primary': '#8b7355',         // 驼棕色
        'primary-hover': '#6b563f',   // 深棕
        'primary-light': '#a89070',   // 浅棕

        // 阴影
        'shadow-light': '#ffffff',
        'shadow-dark': '#d4c8b8',

        // 反馈色
        'success': '#2d7a3e',    // 森绿
        'warning': '#b48a3e',    // 金棕
        'error': '#c53d3d',      // 砖红

        // 灰度辅助色（保持少量灰色）
        'gray-50': '#fafafa',
        'gray-100': '#f5f5f5',
        'gray-200': '#e5e5e5',
        'gray-300': '#d4d4d4',
        'gray-400': '#a3a3a3',
        'gray-500': '#737373',
        'gray-600': '#525252',
        'gray-700': '#404040',
        'gray-800': '#262626',
        'gray-900': '#171717',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
