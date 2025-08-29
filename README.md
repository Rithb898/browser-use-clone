# Website Automation Agent

A powerful AI-powered website automation tool that uses DOM-based element selection to automate browser interactions. Built with Node.js and powered by Gemini 2.0 Flash Lite model.

## Features

- 🤖 AI-powered automation
- 🌐 DOM-based element selection (no screenshots needed)
- 📝 Form filling automation
- 🔄 Interactive CLI interface
- ⚡ Predefined and custom automation tasks
- 🎯 Reliable element targeting strategies

## Available Tools

- **URL Navigation**: Open and navigate to websites
- **Element Interaction**: Click elements using text, CSS selectors, or ARIA attributes
- **Form Handling**: Fill forms, type text, and handle form submissions
- **Page Analysis**: Get page information and available elements
- **Keyboard Control**: Press any keyboard key
- **Page Navigation**: Scroll page up/down
- **Browser Control**: Close browser when done

## Installation

1. Clone the repository:
```bash
git clone https://github.com/Rithb898/browser-use-clone.git
cd browser-use-clone
```

2. Install dependencies:
```bash
npm install
# or
pnpm install
```

3. Set up environment variables:
Create a `.env` file in the root directory with your API keys and configuration.

## Usage

Run the automation agent:

```bash
node agent.js
```

The CLI will guide you through:
1. Choosing between predefined tasks (ChaiCode Signup) or custom tasks
2. Entering required information
3. Executing the automation
4. Viewing results

### Predefined Tasks

Currently includes:
- ChaiCode Signup automation with customizable user details

### Custom Tasks

You can create custom automation tasks by providing detailed instructions for:
- Website navigation
- Element interaction
- Form filling
- And more!

## Project Structure

```
├── agent.js           # Main application file
├── tool/             # Automation tools
│   ├── clickElement.js
│   ├── closeBrowser.js
│   ├── fillFormField.js
│   ├── getFormFields.js
│   ├── getPageInfo.js
│   ├── initBrowser.js
│   ├── openURL.js
│   ├── pressKey.js
│   ├── scrollPage.js
│   ├── typeText.js
│   └── waitForElement.js
└── package.json      # Project dependencies
```

## Best Practices

### Element Finding Strategy
1. Use text content when possible (most reliable)
2. Fallback to CSS selectors or ARIA attributes
3. Multiple strategies are tried automatically

### Form Filling
1. Get form fields information first
2. Fill fields one at a time
3. Use placeholder, id, or name to identify fields
4. Wait between field fills to ensure proper input

## Dependencies

- @openai/agents-extensions
- @ai-sdk/google
- @openai/agents
- @clack/prompts
- dotenv

## License

MIT

---

Made with ❤️ by [Rithb898](https://github.com/Rithb898)
