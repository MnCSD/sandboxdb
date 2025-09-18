import { Command } from 'commander';
import { ApiClient } from '../utils/api';
import { ConfigManager } from '../utils/config';
import { output } from '../utils/output';
import { inputText, inputPassword, confirmAction } from '../utils/prompts';

export const loginCommand = new Command('login')
  .description('Login to SandboxDB')
  .option('--email <email>', 'Email address')
  .action(async (options) => {
    const config = new ConfigManager();
    const api = new ApiClient();

    if (config.isLoggedIn()) {
      const currentUser = config.getCurrentUser();
      output.info(`Already logged in as ${currentUser}`);

      const shouldLogout = await confirmAction('Do you want to logout and login as a different user?');
      if (!shouldLogout) {
        return;
      }

      config.logout();
      output.info('Logged out');
    }

    try {
      let email = options.email;
      if (!email) {
        email = await inputText('Email:', '', (value) => {
          if (!value.includes('@')) {
            return 'Please enter a valid email address';
          }
          return true;
        });
      }

      const password = await inputPassword('Password:');

      output.startSpinner('Logging in...');

      const response = await api.post<{ token: string; user: any }>('/auth/login', { email, password });

      if (response.success && response.data) {
        config.setApiKey(response.data.token, response.data.user.email);
        output.stopSpinner(true, `Logged in as ${response.data.user.email}`);
      } else {
        output.stopSpinner(false, response.error || 'Login failed');
        if (response.error?.includes('Invalid credentials')) {
          output.info('Hint: Use sandboxdb register to create a new account');
        }
      }
    } catch (error) {
      output.stopSpinner(false, 'Request failed');
      output.error(error instanceof Error ? error.message : 'Unknown error');

      if (error instanceof Error && error.message.includes('ECONNREFUSED')) {
        output.error('Cannot connect to SandboxDB API server');
        output.info('Make sure the server is running: npm run dev:server');
      }
    }
  });

export const registerCommand = new Command('register')
  .description('Register a new SandboxDB account')
  .option('--email <email>', 'Email address')
  .action(async (options) => {
    const config = new ConfigManager();
    const api = new ApiClient();

    if (config.isLoggedIn()) {
      const currentUser = config.getCurrentUser();
      output.info(`Already logged in as ${currentUser}`);

      const shouldLogout = await confirmAction('Do you want to logout and register as a different user?');
      if (!shouldLogout) {
        return;
      }

      config.logout();
      output.info('Logged out');
    }

    try {
      let email = options.email;
      if (!email) {
        email = await inputText('Email:', '', (value) => {
          if (!value.includes('@')) {
            return 'Please enter a valid email address';
          }
          return true;
        });
      }

      const password = await inputPassword('Password:');
      const name = await inputText('Full Name (optional):', '');

      output.startSpinner('Creating account...');

      const payload: any = { email, password };
      if (name) {
        payload.name = name;
      }

      const response = await api.post<{ token: string; user: any }>('/auth/register', payload);

      if (response.success && response.data) {
        config.setApiKey(response.data.token, response.data.user.email);
        output.stopSpinner(true, `Account created and logged in as ${response.data.user.email}`);
        output.info('Welcome to SandboxDB! 🎉');
        output.info('Try: sandboxdb source add --help');
      } else {
        output.stopSpinner(false, response.error || 'Registration failed');
      }
    } catch (error) {
      output.stopSpinner(false, 'Request failed');
      output.error(error instanceof Error ? error.message : 'Unknown error');

      if (error instanceof Error && error.message.includes('ECONNREFUSED')) {
        output.error('Cannot connect to SandboxDB API server');
        output.info('Make sure the server is running: npm run dev:server');
      }
    }
  });

export const logoutCommand = new Command('logout')
  .description('Logout from SandboxDB')
  .action(() => {
    const config = new ConfigManager();

    if (!config.isLoggedIn()) {
      output.info('Not logged in');
      return;
    }

    const currentUser = config.getCurrentUser();
    config.logout();
    output.success(`Logged out ${currentUser || 'successfully'}`);
  });

export const whoamiCommand = new Command('whoami')
  .description('Show current logged in user')
  .action(async () => {
    const config = new ConfigManager();
    const api = new ApiClient();

    if (!config.isLoggedIn()) {
      output.info('Not logged in');
      output.info('Use: sandboxdb login');
      return;
    }

    try {
      output.startSpinner('Checking user info...');
      const response = await api.get<any>('/auth/me');

      if (response.success && response.data) {
        output.stopSpinner(true);
        output.success(`Logged in as: ${response.data.email}`);
        output.info(`Name: ${response.data.name || 'Not set'}`);
        output.info(`Plan: ${response.data.plan || 'free'}`);
        output.info(`Role: ${response.data.role || 'user'}`);
      } else {
        output.stopSpinner(false, 'Failed to get user info');
        output.warn('Your session may have expired. Try logging in again.');
      }
    } catch (error) {
      output.stopSpinner(false, 'Failed to get user info');
      output.error('Your session may have expired. Try logging in again.');
    }
  });

